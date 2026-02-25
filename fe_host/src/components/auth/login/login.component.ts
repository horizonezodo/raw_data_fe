import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, ElementRef, HostListener, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { SSOUrlResponse } from '../../../models';
import {
  AuthService,
  CaptchaService,
  LoginFlowService,
  AppConfigService,
  TenantService,
} from '../../../services';
import { getTenantId, ToastService } from '@epas/core';
import { CaptchaComponent } from '../captcha/captcha.component';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'lib-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule,
    CaptchaComponent,
    MatIconModule,
  ],
})
export class LoginComponent implements OnInit, OnDestroy {
  loginForm!: FormGroup;
  isLoading = false;
  private readonly unSubscribe: Subscription[] = [];
  isShowCaptcha = true;
  isShowSSO = false;
  isShowTenant = false;
  tenantInput = '';
  isEditingTenant = false;
  isTenantValid = false;
  isTenantChecking = false;
  tenantError = '';
  tenantName = '';
  private ignoreNextClickOutside = false;

  @ViewChild(CaptchaComponent) captchaRef!: CaptchaComponent;
  @ViewChild('tenantWrapper', { read: ElementRef }) tenantWrapper?: ElementRef;

  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly loginFlow = inject(LoginFlowService);
  private readonly appConfigService = inject(AppConfigService);
  private readonly tenantService = inject(TenantService);

  ngOnInit(): void {
    this.initForm();
    this.checkCaptchaAndSSOSettings();
    this.loadAndVerifyTenant();
  }

  get canSubmit(): boolean {
    if (!this.loginForm?.valid) return false;
    if (this.isShowTenant && !this.isTenantValid) return false;
    if (this.isShowCaptcha) {
      try {
        const payload = this.captchaRef?.getCaptchaPayload?.();
        return !!payload;
      } catch {
        return false;
      }
    }
    return true;
  }

  initForm() {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  async submit() {
    if (!this.loginForm.valid) return;

    this.isLoading = true;
    const res = this.loginForm.value;

    // 1) Login lần đầu, gửi kèm captcha
    let verifyCaptcha: { code: string; token: string } | null = null;
    if (this.isShowCaptcha && this.captchaRef) {
      const payload = this.captchaRef.getCaptchaPayload();
      if (!payload) {
        this.isLoading = false;
        this.toastService.showError('Vui lòng nhập captcha', 'Cảnh báo');
        this.cdr.detectChanges();
        return;
      }
      verifyCaptcha = payload;
    }

    this.authService.loginFirst(res?.username, res?.password, verifyCaptcha).subscribe({
      next: () => this.handlePostAuth(res?.username),
      error: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });

    if (this.isShowCaptcha && this.captchaRef) {
      this.captchaRef.refreshCaptcha();
    }
  }

  private handlePostAuth(username: string) {
    if (!username) {
      this.isLoading = false;
      this.cdr.detectChanges();
      return;
    }
    this.loginFlow
      .complete(username)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        }),
      )
      .subscribe({
        next: () => {},
        error: () => {},
      });
  }

  handleLoginWithSSO() {
    this.authService.loginWithSSO().subscribe({
      next: (res: SSOUrlResponse) => {
        globalThis.location.href = res.url;
      },
    });
  }

  private checkCaptchaAndSSOSettings() {
    // Lấy config từ AppConfigService (đã được load trong APP_INITIALIZER)
    const config = this.appConfigService.getAppConfig();

    // Set captcha enabled
    this.isShowCaptcha = config.captcha?.enabled || false;

    // Set SSO enabled
    this.isShowSSO = this.appConfigService.isSsoEnabled();

    // Set multitenancy enabled
    this.isShowTenant = this.appConfigService.isMultitenancyEnabled();

    this.cdr.detectChanges();
  }

  private loadAndVerifyTenant() {
    if (!this.isShowTenant) return;

    const tenantId = getTenantId();
    if (tenantId) {
      this.tenantInput = tenantId;
      this.verifyTenant();
    }
  }

  onTenantInput(event: Event) {
    const input = event.target as HTMLInputElement;
    this.tenantInput = input.value;
    this.isEditingTenant = true;
    this.isTenantValid = false;
    this.tenantError = '';
    this.cdr.detectChanges();
  }

  verifyTenant() {
    // Allow empty tenant (access default host)
    if (!this.tenantInput || this.tenantInput.trim() === '') {
      this.isTenantValid = true;
      this.isEditingTenant = false;
      this.tenantError = '';
      this.tenantName = ''; // Empty name for default host
      localStorage.removeItem('tenant_id'); // Remove tenant_id from localStorage

      // Reload app config without tenant
      this.appConfigService.loadAppConfig().then(() => {
        this.checkCaptchaAndSSOSettings();
      });
      this.cdr.detectChanges();
      return;
    }

    this.isTenantChecking = true;
    this.tenantError = '';
    this.cdr.detectChanges();

    this.tenantService.checkTenantExist(this.tenantInput.trim()).subscribe({
      next: (exists) => {
        this.isTenantChecking = false;
        if (exists) {
          this.isTenantValid = true;
          this.isEditingTenant = false;
          this.tenantError = '';
          this.tenantName = this.tenantInput.trim(); // Store tenant name
          localStorage.setItem('tenant_id', this.tenantInput.trim());

          // Reload app config với tenant mới
          this.appConfigService.loadAppConfig().then(() => {
            this.checkCaptchaAndSSOSettings();
          });
        } else {
          this.isTenantValid = false;
          this.isEditingTenant = true;
          this.tenantError = 'Mã đơn vị không tồn tại';
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.isTenantChecking = false;
        this.isTenantValid = false;
        this.isEditingTenant = true;
        this.tenantError = 'Mã đơn vị không tồn tại';
        this.cdr.detectChanges();
      },
    });
  }

  handleTenantAction() {
    if (this.isTenantValid) {
      // Nếu đã valid, cho phép edit lại
      this.isEditingTenant = true;
      this.isTenantValid = false;
    } else {
      // Nếu chưa valid, verify
      this.verifyTenant();
    }
  }

  startTenantEdit() {
    this.ignoreNextClickOutside = true;
    this.isEditingTenant = true;
    this.isTenantValid = false;
    this.cdr.detectChanges();
  }

  cancelTenantEdit() {
    this.isEditingTenant = false;
    this.isTenantValid = true;
    this.tenantError = '';
    // Restore original tenant input
    this.tenantInput = this.tenantName || this.tenantInput;
    this.cdr.detectChanges();
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    if (!this.isShowTenant || this.isTenantValid || this.ignoreNextClickOutside) {
      this.ignoreNextClickOutside = false;
      return;
    }

    // Nếu đã có lỗi, không cần gọi lại API
    if (this.tenantError) {
      return;
    }

    const clickedInside = this.tenantWrapper?.nativeElement?.contains(event.target);
    if (!clickedInside && !this.isTenantChecking) {
      this.handleTenantAction();
    }
  }

  getTenantIdDisplay(): string {
    return getTenantId() || 'Chưa chọn';
  }

  openTenantDialog() {
    const currentTenantId = getTenantId() || '';
    const newTenantId = prompt('Nhập mã đơn vị:', currentTenantId);

    if (newTenantId !== null && newTenantId.trim() !== '') {
      const trimmedId = newTenantId.trim();
      localStorage.setItem('tenant_id', trimmedId);
      this.cdr.detectChanges();

      // Reload app config với tenant mới
      this.appConfigService.loadAppConfig().then(() => {
        this.checkCaptchaAndSSOSettings();
      });
    }
  }

  ngOnDestroy() {
    for (const sb of this.unSubscribe) {
      sb.unsubscribe();
    }
  }
}
