import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  convertToFormData,
  convertToSettings,
  FormFieldComponent,
  ToastService,
} from '@epas/core';
import { FAVORITE_SETTING_MAP } from '@/constants/setting.constant';
import { SettingService } from '@/services/setting.service';
import { Setting } from '@/interfaces/setting.interface';

@Component({
  selector: 'app-favorites-count',
  imports: [CommonModule, ReactiveFormsModule, FormFieldComponent],
  templateUrl: './favorites-count.component.html',
  styleUrls: ['./favorites-count.component.scss'],
})
export class FavoritesCountComponent implements OnInit {
  formFavorite!: FormGroup;
  isSubmitting = false;

  settingCodes = Object.keys(FAVORITE_SETTING_MAP);
  settingMap: Record<string, string> = FAVORITE_SETTING_MAP;

  private readonly fb = inject(FormBuilder);
  private readonly toastService = inject(ToastService);
  private readonly settingService = inject(SettingService);

  ngOnInit(): void {
    this.initForm();
    this.loadData();
  }

  private initForm(): void {
    this.formFavorite = this.fb.group({
      numberForUser: [null, [Validators.min(0)]],
      numberOnMenu: [null, [Validators.min(0)]],
    });
  }

  private loadData(): void {
    this.settingService.getSetting(this.settingCodes).subscribe({
      next: (settings: Setting[]) => {
        const formValues = convertToFormData(settings, this.settingMap);
        this.formFavorite.patchValue(formValues);
      },
      error: () => {
        this.toastService.showError('Không thể tải dữ liệu cài đặt!', 'Thất bại');
      },
    });
  }

  onSave(): void {
    if (this.formFavorite.valid) {
      this.isSubmitting = true;
      const settings = convertToSettings(this.formFavorite.value, this.settingMap);

      this.settingService.createOrUpdateSetting(settings).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.toastService.showSuccess('Cập nhật số yêu thích thành công!', 'Thành công');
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
    return this.formFavorite.get(controlName);
  }

  private markFormGroupTouched(): void {
    for (const key in this.formFavorite.controls) {
      if (Object.hasOwn(this.formFavorite.controls, key)) {
        this.formFavorite.controls[key].markAsTouched();
      }
    }
  }
}
