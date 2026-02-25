import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import {
  AuthService,
  ResourceMappingDto,
  LoginDto,
  LoginInfo,
  SettingService,
  SettingLayout,
} from 'admin/data-access';
import { ToastService } from '@mfe/service-common';
import { CaptchaComponent } from '../captcha/captcha.component';
import { environment } from 'environment';
import { TransactionBranchComponent } from '../transaction-branch/transaction-branch.component';
import { MODAL_SIZE } from 'regex';
import { MatDialog } from '@angular/material/dialog';

// Ép kiểu window để TypeScript không báo lỗi
declare global {
  interface Window {
    iframeLoaded?: boolean;
  }
}

@Component({
  selector: 'lib-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit, OnDestroy {
  @ViewChild(CaptchaComponent) captchaComponent: CaptchaComponent;
  loginForm: FormGroup;
  isLoading: boolean = false;
  captchaControl = new FormControl('');
  dto: LoginDto;
  dtoMapping: ResourceMappingDto[] = [];
  showIframe = false;
  private unSubscribe: Subscription[] = [];
  urlProxy = environment.urlProxyTableau;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private toastService: ToastService,
    private settingService: SettingService,
    private cdr: ChangeDetectorRef,
    private md: MatDialog
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  initForm() {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  onCaptchaValidated(isValid: boolean) {
    if (!isValid) {
      this.captchaComponent.refreshCaptcha();
      this.toastService.showError('Mã Captcha không chính xác', 'Cảnh báo');
      return;
    }

    // Nếu captcha hợp lệ, gọi logic login
    this.processLogin();

    // Refresh captcha sau khi validate
    if (this.captchaComponent) {
      this.captchaComponent.refreshCaptcha();
    }
  }

  submit() {
    if (this.captchaComponent && this.captchaComponent.isCaptchaEnabled) {
      // Chỉ validate captcha nếu captcha được bật
      this.captchaComponent.validateCaptcha();
    } else {
      // Nếu captcha bị tắt, gọi trực tiếp logic login
      this.processLogin();
    }
  }

  private processLogin() {
    if (this.loginForm.valid) {
      this.isLoading = true;
      const res = this.loginForm.value;

      this.dto = {
        username: res?.username,
        password: '',
        branchCode: '',
      };

      this.authService.getBranch(this.dto).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.dtoMapping = response;
          if (this.dtoMapping.length === 1) {
            this.handleLogin(res?.username, res?.password, this.dtoMapping[0]);
          } else {
            this.openModal(res?.username, res?.password);
          }
          this.cdr.detectChanges();
        },
        error: () => {
          this.isLoading = false;
          this.toastService.showError('Không có thông tin chi nhánh', 'Lỗi');
          this.cdr.detectChanges();
        },
      });
    }
  }

  openModal(username: string, password: string): void {
    const dialogRef = this.md.open(TransactionBranchComponent, {
      autoFocus: false,
      data: {
        dtoMapping: this.dtoMapping,
      },
      width: MODAL_SIZE.MEDIUM.width,
      height: MODAL_SIZE.MEDIUM.height,
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res) {
        this.handleLogin(username, password, res);
      }
    });
  }

  handleLogin(username: string, password: string, res: ResourceMappingDto) {
    this.authService.login(username, password, res.resourceCode).subscribe({
      next: (response) => {
        this.isLoading = false;
        const dataLogin: LoginInfo = {
          username: username,
          resource: res,
        };
        this.authService.setLoginInfo(dataLogin);
        const token = response?.access_token;
        this.authService.isLoggedInSubject.next(true);
        const iframe = document.getElementById(
          'tokenFrame'
        ) as HTMLIFrameElement;
        if (iframe.contentWindow) {
          iframe.contentWindow.postMessage(token, this.urlProxy);
        }

        setTimeout(() => {
          this.router.navigate(['/']);
        }, 500);
        this.toastService.showSuccess('Đăng nhập thành công', 'Thành công');
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.toastService.showError(
          'Thông tin đăng nhập không chính xác',
          'Thất bại'
        );
        this.cdr.detectChanges();
      },
    });
  }

  ngOnDestroy() {
    this.unSubscribe.forEach((sb) => sb.unsubscribe());
  }
}
