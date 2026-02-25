import { ChangeDetectorRef, Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatAccordion, MatExpansionPanel, MatExpansionPanelHeader } from '@angular/material/expansion';

import { CropImgComponent } from './crop-img/crop-img.component';
import { convertToFormData, convertToSettings, FormFieldComponent, ToastService } from '@epas/core';
import { LAYOUT_SETTING_MAP, SETTING_CODE } from '@/constants/setting.constant';
import { SettingService } from '@/services/setting.service';
import { Setting } from '@/interfaces/setting.interface';

@Component({
  selector: 'app-display-info',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatAccordion,
    MatExpansionPanel,
    MatExpansionPanelHeader,
    CropImgComponent,
    FormFieldComponent
  ],
  templateUrl: './display-info.component.html',
  styleUrls: ['./display-info.component.scss'],
  standalone: true
})
export class DisplayInfoComponent implements OnInit {
  formDisplayInfo!: FormGroup;
  isSubmitting = false;

  settingCodes = Object.keys(LAYOUT_SETTING_MAP);
  settingMap: Record<string, string> = LAYOUT_SETTING_MAP;

  idLogoLogin = SETTING_CODE.LAYOUT.IMAGE_LOGIN;
  idLogoDashboard = SETTING_CODE.LAYOUT.IMAGE_LEFT;

  @ViewChild('cropImgLogin') cropImgLogin!: CropImgComponent;
  @ViewChild('cropImgDashboard') cropImgDashboard!: CropImgComponent;

  private readonly fb = inject(FormBuilder);
  private readonly toastService = inject(ToastService);
  private readonly settingService = inject(SettingService);
  private readonly cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.initForm();
    this.loadData();
  }

  private initForm(): void {
    this.formDisplayInfo = this.fb.group({
      systemName: [''],
      supportPhone: ['', [Validators.pattern(/^\d{10,11}$/)]],
      supportEmail: ['', [Validators.email]],
      website: ['', [Validators.pattern(/^https?:\/\/.+/)]],
      urlLogoLogin: [''],
      urlLogoDashboard: [''],
      loginSSO: [false],
      header: [''],
      footer: [''],
      isFullFooter: [false],
    });
  }

  private loadData(): void {
    this.settingService.getSetting(this.settingCodes).subscribe({
      next: (settings: Setting[]) => {
        const formValues = convertToFormData(settings, this.settingMap);
        this.formDisplayInfo.patchValue(formValues);
        // Convert SSO value from "0"/"1" string to boolean
        const ssoValue = formValues['loginSSO'];
        const isFullFooterValue = formValues['isFullFooter'];

        const loginSSO = this.toBoolean(ssoValue);
        const isFullFooter = this.toBoolean(isFullFooterValue);

        this.formDisplayInfo.patchValue({
          ...(loginSSO !== null && { loginSSO }),
          ...(isFullFooter !== null && { isFullFooter })
        });

        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.showError('Không thể tải dữ liệu cài đặt!', 'Thất bại');
      },
    });
  }

  onSave(): void {
    if (this.formDisplayInfo.valid) {
      // Check if there are pending uploads and trigger them
      const pendingUploads = this.getPendingUploads();

      if (pendingUploads.length > 0) {
        this.toastService.showInfo('Đang upload ảnh trước khi lưu cấu hình...', 'Thông báo');
        this.uploadPendingImages(pendingUploads);
        return;
      }

      this.saveConfiguration();
    } else {
      this.markFormGroupTouched();
      this.toastService.showWarning('Vui lòng kiểm tra lại thông tin!', 'Cảnh báo!');
    }
  }

  private getPendingUploads(): CropImgComponent[] {
    const pendingUploads: CropImgComponent[] = [];

    if (this.cropImgLogin?.croppedFileName && !this.cropImgLogin?.uploadedUrl) {
      pendingUploads.push(this.cropImgLogin);
    }

    if (this.cropImgDashboard?.croppedFileName && !this.cropImgDashboard?.uploadedUrl) {
      pendingUploads.push(this.cropImgDashboard);
    }

    return pendingUploads;
  }

  private uploadPendingImages(pendingUploads: CropImgComponent[]): void {
    let completedUploads = 0;
    const totalUploads = pendingUploads.length;

    for (const component of pendingUploads) {
      component.uploadedUrlChange.subscribe((url: string | null) => {
        if (url) {
          completedUploads++;

          if (completedUploads === totalUploads) {
            // All uploads completed, now save configuration
            this.saveConfiguration();
          }
        }
      });

      // Trigger upload
      component.uploadFile();
    }
  }

  private saveConfiguration(): void {
    this.isSubmitting = true;
    const formValue = { ...this.formDisplayInfo.value };
    // Convert SSO boolean to "0"/"1" string before converting to settings
    if (formValue.loginSSO !== undefined) {
      formValue.loginSSO = formValue.loginSSO ? '1' : '0';
    }
    if (formValue.isFullFooter !== undefined) {
      formValue.isFullFooter = formValue.isFullFooter ? '1' : '0';
    }
    const settings = convertToSettings(formValue, this.settingMap);

    this.settingService.createOrUpdateSetting(settings).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.toastService.showSuccess('Cập nhật thông tin xuất hiện thành công!', 'Thành công');
        this.settingService.reset();
        this.cdr.detectChanges();

      },
      error: () => {
        this.isSubmitting = false;
        this.toastService.showError('Cập nhật thông tin xuất hiện thất bại!', 'Thất bại');
      },
    });
  }

  getControl(controlName: string) {
    return this.formDisplayInfo.get(controlName);
  }

  private markFormGroupTouched(): void {
    for (const key of Object.keys(this.formDisplayInfo.controls)) {
      const control = this.formDisplayInfo.get(key);
      control?.markAsTouched();
    }
  }

  // Event handlers for logo URL changes
  onLogoLoginChange(url: string | null): void {
    this.formDisplayInfo.patchValue({ urlLogoLogin: url });
  }

  onLogoDashboardChange(url: string | null): void {
    this.formDisplayInfo.patchValue({ urlLogoDashboard: url });
  }

  private toBoolean(value: unknown): boolean | null {
    if (value === '1' || value === 'true' || value === true) {
      return true;
    }
    if (value === '0' || value === 'false' || value === false) {
      return false;
    }
    return null;
  }

}
