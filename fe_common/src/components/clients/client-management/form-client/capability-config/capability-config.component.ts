import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { CommonModule } from '@angular/common';
import { ReplaySubject } from 'rxjs';

import { FormClientComponent } from '../form-client.component';
import { ToastService } from '@epas/core';
import { Client } from '@/interfaces/client.interface';

@Component({
  selector: 'app-capability-config',
  imports: [ReactiveFormsModule, CommonModule, MatSlideToggleModule, MatCheckboxModule],
  templateUrl: './capability-config.component.html',
  styleUrls: ['./capability-config.component.scss'],
})
export class CapabilityConfigComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly toastService = inject(ToastService);
  private readonly dialogRef = inject(MatDialogRef<FormClientComponent>);
  private readonly clientService: any = null;

  formGroup!: FormGroup;
  // private _enableWifi: boolean = false;
  private readonly destroyed$ = new ReplaySubject<boolean>(1);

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
      serviceAccountsEnabled: [false],
    });
  }

  get publicClientLabel(): string {
    return this.formGroup.get('publicClient')?.value ? 'Off' : 'On';
  }

  togglePublicClient(isChecked: boolean): void {
    if (isChecked) {
      this.formGroup.get('serviceAccountsEnabled')?.enable();
      this.formGroup.get('authorizationServicesEnabled')?.enable();
    } else {
      this.formGroup.get('serviceAccountsEnabled')?.setValue(false);
      this.formGroup.get('serviceAccountsEnabled')?.disable();
      this.formGroup.get('authorizationServicesEnabled')?.setValue(false);
      this.formGroup.get('authorizationServicesEnabled')?.disable();
    }
    this.formGroup.get('publicClient')?.setValue(!isChecked);
  }

  get authorizationLabel(): string {
    return this.formGroup.get('authorizationServicesEnabled')?.value ? 'On' : 'Off';
  }

  toggleAuthorization(isChecked: boolean): void {
    if (isChecked) {
      this.formGroup.get('serviceAccountsEnabled')?.setValue(true);
      this.formGroup.get('serviceAccountsEnabled')?.disable();
    } else {
      this.formGroup.get('serviceAccountsEnabled')?.enable();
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
