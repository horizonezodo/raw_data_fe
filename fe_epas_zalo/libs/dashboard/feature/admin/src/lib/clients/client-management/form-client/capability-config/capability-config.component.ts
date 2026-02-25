import {Component, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, FormControl, FormGroup} from "@angular/forms";
import {ReplaySubject} from "rxjs";
import {Client, ClientsService} from "admin/data-access";
import {ToastService} from "@mfe/service-common";
import {MatDialogRef} from "@angular/material/dialog";
import {FormClientComponent} from "../form-client.component";

@Component({
  selector: 'lib-capability-config',
  templateUrl: './capability-config.component.html',
  styleUrls: ['./capability-config.component.scss'],
})
export class CapabilityConfigComponent implements OnInit, OnDestroy {
  formGroup: FormGroup;
  private _enableWifi: boolean = false;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(private fb: FormBuilder,
              private clientService: ClientsService,
              private toastService: ToastService,
              private dialogRef: MatDialogRef<FormClientComponent>,
  ) {
  }

  ngOnInit() {
    this.initForm();
  }

  initForm() {
    this.formGroup = this.fb.group({
      publicClient: [true],
      authorizationServicesEnabled: [false],
      standardFlowEnabled: [true],
      directAccessGrantsEnabled: [true],
      implicitFlowEnabled: [false],
      serviceAccountsEnabled: [false]
    });

  }

  get publicClientLabel(): string {
    return this.formGroup.get('publicClient')?.value ? 'Off' : 'On'
  }

  togglePublicClient(isChecked: boolean): void {
    if(!isChecked) {
      this.formGroup.get('serviceAccountsEnabled')?.setValue(false);
      this.formGroup.get('serviceAccountsEnabled')?.disable();
      this.formGroup.get('authorizationServicesEnabled')?.setValue(false);
      this.formGroup.get('authorizationServicesEnabled')?.disable();
    } else {
      this.formGroup.get('serviceAccountsEnabled')?.enable();

      this.formGroup.get('authorizationServicesEnabled')?.enable();
    }
    this.formGroup.get('publicClient')?.setValue(!isChecked);
  }

  get authorizationLabel(): string {
    return this.formGroup.get('authorizationServicesEnabled')?.value ? "On" : "Off";
  }


  toggleAuthorization(isChecked: boolean): void {
    if(!isChecked) {
      this.formGroup.get('serviceAccountsEnabled')?.enable();
    } else {
      this.formGroup.get('serviceAccountsEnabled')?.setValue(true);
      this.formGroup.get('serviceAccountsEnabled')?.disable();
    }
    this.formGroup.get('authorizationServicesEnabled')?.setValue(isChecked);
  }



  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  saveData(): Client {
    return this.formGroup.getRawValue();
  }


  closeModal() {
    this.dialogRef.close(true);
  }


  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
