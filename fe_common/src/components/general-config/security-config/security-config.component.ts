import { SecurityConfig, Setting } from '@/interfaces/setting.interface';
import { SettingService } from '@/services/setting.service';
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  MatAccordion,
  MatExpansionPanel,
  MatExpansionPanelHeader,
} from '@angular/material/expansion';
import { FormFieldComponent, ToastService } from '@epas/core';

@Component({
  selector: 'app-security-config',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    FormFieldComponent,
    MatAccordion,
    MatExpansionPanel,
    MatExpansionPanelHeader,
  ],
  templateUrl: './security-config.component.html',
  styleUrls: ['./security-config.component.scss'],
})
export class SecurityConfigComponent implements OnInit {
  formSecurity!: FormGroup;
  isSubmitting = false;
  singleDeviceMode = false;

  private readonly fb = inject(FormBuilder);
  private readonly settingService = inject(SettingService);
  private readonly toastService = inject(ToastService);

  ngOnInit(): void {
    this.initForm();
    this.loadData();
    this.loadSingleDeviceMode();
  }

  private initForm(): void {
    this.formSecurity = this.fb.group({
      requireLowerCase: [false],
      requireUpperCase: [false],
      requireDigit: [false],
      requireSpecialChar: [false],
      minLength: [null, [Validators.min(1)]],
      passwordExpireDays: [null, [Validators.min(0)]],
      passwordBlacklist: [''],
      lockOnFailure: [false],
      maxFailedAttempts: [null, [Validators.min(0)]],
      sessionTimeoutSeconds: [null, [Validators.min(0)]],
    });
  }

  private loadData(): void {
    this.settingService.getSecurityConfig().subscribe({
      next: (config: SecurityConfig) => {
        const formValues = {
          requireLowerCase: config.requireLowerCase ?? false,
          requireUpperCase: config.requireUpperCase ?? false,
          requireDigit: config.requireDigit ?? false,
          requireSpecialChar: config.requireSpecialChar ?? false,
          minLength: config.minLength ?? null,
          passwordExpireDays: config.passwordExpireDays ?? null,
          passwordBlacklist: config.passwordBlacklist ?? '',
          lockOnFailure: config.lockOnFailure ?? false,
          maxFailedAttempts: config.maxFailedAttempts ?? null,
          sessionTimeoutSeconds: config.sessionTimeoutSeconds ?? null,
        };
        this.formSecurity.patchValue(formValues);
      },
      error: () => {
        this.toastService.showError('Không thể tải cấu hình bảo mật', 'Lỗi');
      },
    });
  }

  private loadSingleDeviceMode(): void {
    this.settingService.getSetting(['Session']).subscribe({
      next: (settings) => {
        const sessionSetting = settings.find((s) => s.settingCode === 'Session');
        if (sessionSetting) {
          this.singleDeviceMode = sessionSetting.settingValue === '1';
        }
      },
      error: () => {
        this.toastService.showError('Không thể tải cấu hình Session', 'Lỗi');
      },
    });
  }

  onSave(): void {
    if (!this.formSecurity.valid) {
      this.markFormTouched();
      this.toastService.showWarning('Vui lòng kiểm tra lại thông tin!', 'Cảnh báo');
      return;
    }

    this.isSubmitting = true;

    const rawValue = this.formSecurity.value;
    const securityConfig: SecurityConfig = {
      requireLowerCase: rawValue.requireLowerCase,
      requireUpperCase: rawValue.requireUpperCase,
      requireDigit: rawValue.requireDigit,
      requireSpecialChar: rawValue.requireSpecialChar,
      minLength: rawValue.minLength,
      passwordExpireDays: rawValue.passwordExpireDays,
      passwordBlacklist: rawValue.passwordBlacklist,
      lockOnFailure: rawValue.lockOnFailure,
      maxFailedAttempts: rawValue.maxFailedAttempts,
      sessionTimeoutSeconds: rawValue.sessionTimeoutSeconds,
    };

    const sessionSetting: Setting = {
      settingCode: 'Session',
      settingValue: this.singleDeviceMode ? '1' : '0',
    };

    forkJoin({
      security: this.settingService.updateSecurityConfig(securityConfig),
      session: this.settingService.createOrUpdateSetting([sessionSetting]),
    }).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.toastService.showSuccess('Cập nhật cấu hình thành công', 'Thành công');
      },
      error: () => {
        this.isSubmitting = false;
        this.toastService.showError('Cập nhật cấu hình thất bại', 'Lỗi');
        // Revert lại giá trị cũ
        this.loadSingleDeviceMode();
      },
    });
  }

  getControl(controlName: string) {
    return this.formSecurity.get(controlName);
  }

  private markFormTouched(): void {
    for (const key in this.formSecurity.controls) {
      if (Object.hasOwn(this.formSecurity.controls, key)) {
        this.formSecurity.controls[key].markAsTouched();
      }
    }
  }
}
