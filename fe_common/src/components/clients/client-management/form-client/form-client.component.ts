import { Component, inject, ViewChild } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import { CommonModule } from '@angular/common';

import { GeneralSettingComponent } from './general-setting/general-setting.component';
import { CapabilityConfigComponent } from './capability-config/capability-config.component';
import { BtnComponent, ToastService } from '@epas/core';

@Component({
  selector: 'app-form-client',
  imports: [
    CommonModule,
    MatTabsModule,
    BtnComponent,
    GeneralSettingComponent,
    CapabilityConfigComponent,
  ],
  templateUrl: './form-client.component.html',
  styleUrls: ['./form-client.component.scss'],
})
export class FormClientComponent {
  title = 'Thêm mới Client';
  private readonly toastService = inject(ToastService);
  private readonly dialogRef = inject(MatDialogRef<FormClientComponent>);
  private readonly clientService: any = null;

  disable = false;
  @ViewChild(GeneralSettingComponent) generalSettingComponent!: GeneralSettingComponent;
  @ViewChild(CapabilityConfigComponent) capabilityConfigComponent!: CapabilityConfigComponent;

  saveData() {
    if (this.generalSettingComponent.formGroup.invalid || !this.clientService) {
      this.toastService.showWarning('Vui lòng điền đủ thông tin bắt buộc', 'Warning');
      return;
    }
    const general = this.generalSettingComponent.saveData();
    const capability = this.capabilityConfigComponent.saveData();
    const dataClient = {
      clientId: general.clientId,
      name: general.name,
      description: general.description,
      publicClient: capability.publicClient,
      authorizationServicesEnabled: capability.authorizationServicesEnabled,
      standardFlowEnabled: capability.standardFlowEnabled,
      directAccessGrantsEnabled: capability.directAccessGrantsEnabled,
      implicitFlowEnabled: capability.implicitFlowEnabled,
      serviceAccountsEnabled: capability.serviceAccountsEnabled,
    };
    this.clientService.create(dataClient).subscribe({
      next: () => {
        this.toastService.showSuccess('Thêm thành công', 'Thành công');
        this.closeModal();
      },
      error: () => {
        this.toastService.showError('Thêm thất bại', 'Lỗi');
      },
    });
  }

  closeModal() {
    this.dialogRef.close(true);
  }
}
