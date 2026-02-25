import { CAPTCHA_OPTIONS } from '@/constants/captcha.constants';
import { CAPTCHA_SETTING_MAP } from '@/constants/setting.constant';
import { Setting } from '@/interfaces/setting.interface';
import { SettingService } from '@/services/setting.service';
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { convertToFormData, convertToSettings, FormFieldComponent, ToastService } from '@epas/core';

@Component({
  selector: 'app-captcha-config',
  imports: [CommonModule, ReactiveFormsModule, FormFieldComponent],
  templateUrl: './captcha-config.component.html',
  styleUrls: ['./captcha-config.component.scss'],
})
export class CaptchaConfigComponent implements OnInit {
  formCaptcha!: FormGroup;
  isSubmitting = false;

  settingCodes = Object.keys(CAPTCHA_SETTING_MAP);
  settingMap: Record<string, string> = CAPTCHA_SETTING_MAP;
  dataTypeOptions = CAPTCHA_OPTIONS.DATA_TYPE;
  caseSensitiveOptions = CAPTCHA_OPTIONS.CASE_SENSITIVE;
  isApplyOptions = CAPTCHA_OPTIONS.IS_APPLY;

  private readonly fb = inject(FormBuilder);
  private readonly toastService = inject(ToastService);
  private readonly settingService = inject(SettingService);

  ngOnInit(): void {
    this.initForm();
    this.loadData();
  }

  private initForm(): void {
    this.formCaptcha = this.fb.group({
      length: [null, [Validators.required, Validators.min(1)]],
      dataType: [null, Validators.required],
      caseSensitive: [null, Validators.required],
      isApply: [null, Validators.required],
    });
  }

  private loadData(): void {
    this.settingService.getSetting(this.settingCodes).subscribe({
      next: (settings: Setting[]) => {
        const formValues = convertToFormData(settings, this.settingMap);
        this.formCaptcha.patchValue(formValues);
      },
      error: () => {
        this.toastService.showError('Không thể tải dữ liệu cài đặt!', 'Thất bại');
      },
    });
  }

  onSave(): void {
    if (this.formCaptcha.valid) {
      this.isSubmitting = true;
      const settings = convertToSettings(this.formCaptcha.value, this.settingMap);

      this.settingService.createOrUpdateSetting(settings).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.toastService.showSuccess('Cập nhật cấu hình Captcha thành công!', 'Thành công');
        },
        error: () => {
          this.isSubmitting = false;
          this.toastService.showError('Cập nhật thất bại!', 'Thất bại');
        },
      });
    } else {
      this.markFormGroupTouched();
      this.toastService.showWarning('Vui lòng kiểm tra lại thông tin!', 'Cảnh báo!');
    }
  }

  getControl(controlName: string) {
    return this.formCaptcha.get(controlName);
  }

  private markFormGroupTouched(): void {
    for (const key in this.formCaptcha.controls) {
      if (Object.hasOwn(this.formCaptcha.controls, key)) {
        this.formCaptcha.controls[key].markAsTouched();
      }
    }
  }
}
