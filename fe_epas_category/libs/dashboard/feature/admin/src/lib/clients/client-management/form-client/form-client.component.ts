import {Component, OnInit, ViewChild} from '@angular/core';
import {FormBuilder} from '@angular/forms';
import {ToastService} from '@mfe/service-common';
import {MatDialogRef} from '@angular/material/dialog';
import {ClientRq, ClientsService} from 'admin/data-access';
import {GeneralSettingComponent} from "./general-setting/general-setting.component";
import {CapabilityConfigComponent} from "./capability-config/capability-config.component";

@Component({
  selector: 'lib-form-client',
  templateUrl: './form-client.component.html',
  styleUrls: ['./form-client.component.scss'],
})
export class FormClientComponent implements OnInit {
  disable = false;
  @ViewChild(GeneralSettingComponent) generalSettingComponent: GeneralSettingComponent;
  @ViewChild(CapabilityConfigComponent) capabilityConfigComponent: CapabilityConfigComponent;


  constructor(private fb: FormBuilder,
              private clientService: ClientsService,
              private toastService: ToastService,
              private dialogRef: MatDialogRef<FormClientComponent>,
  ) {
  }

  ngOnInit() {

  }


  saveData() {
    if (this.generalSettingComponent.formGroup.invalid) {
      this.toastService.showWarning("Vui lòng điền đủ thông tin bắt buộc", "Warring");
      return
    }
    const general = this.generalSettingComponent.saveData();
    const capability = this.capabilityConfigComponent.saveData();
    const dataClient: ClientRq = {
      clientId: general.clientId,
      name: general.name,
      description: general.description,
      publicClient: capability.publicClient,
      authorizationServicesEnabled: capability.authorizationServicesEnabled,
      standardFlowEnabled: capability.standardFlowEnabled,
      directAccessGrantsEnabled: capability.directAccessGrantsEnabled,
      implicitFlowEnabled: capability.implicitFlowEnabled,
      serviceAccountsEnabled: capability.serviceAccountsEnabled
    }
    this.clientService.create(dataClient).subscribe({
      next: () => {
        this.toastService.showSuccess('Thêm thành công', 'Success');
        this.closeModal();
      },
      error: (err) => {
        this.toastService.showError("Thêm thất bại", "Errors")
        console.error(err);
      }
    })
  }


  closeModal() {
    this.dialogRef.close(true);
  }


}
