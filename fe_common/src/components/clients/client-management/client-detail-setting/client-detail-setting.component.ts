import { Component, inject, Input, OnDestroy, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CommonModule, Location } from '@angular/common';
import { ReplaySubject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { BtnComponent, FormFieldComponent, TitleFlexComponent, ToastService } from '@epas/core';
import { ClientsService } from '@/services/clients.service';
import { Client } from '@/interfaces/client.interface';

@Component({
  selector: 'app-client-detail-setting',
  imports: [
    ReactiveFormsModule,
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSlideToggleModule,
    MatCheckboxModule,
    FormFieldComponent,
    BtnComponent,
    TitleFlexComponent
  ],
  templateUrl: './client-detail-setting.component.html',
  styleUrls: ['./client-detail-setting.component.scss'],
  standalone: true
})
export class ClientDetailSettingComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly toastService = inject(ToastService);
  private readonly location = inject(Location);
  private readonly clientService = inject(ClientsService);

  @Input() id!: string;
  formGroup!: FormGroup;
  clientData!: Client;
  disable = false;
  private readonly destroyed$ = new ReplaySubject<boolean>(1);

  ngOnInit() {
    this.initForm();
    this.getClient();
  }

  initForm() {
    this.formGroup = this.fb.group({
      protocol: ['OpenID Connect'],
      clientId: ['', [Validators.required, Validators.minLength(3)]],
      name: [''],
      description: [''],
      publicClient: [false],
      authorizationServicesEnabled: [false],
      standardFlowEnabled: [true],
      directAccessGrantsEnabled: [true],
      implicitFlowEnabled: [false],
      serviceAccountsEnabled: [false],
    });
    this.formGroup.get('protocol')?.disable();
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

  getClient() {
    if (this.id && this.clientService) {
      this.clientService
        .findOne(this.id)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: (res: { data: Client }) => {
            this.clientData = res.data;
            if (this.clientService.changeIsClientSecret) {
              this.clientService.changeIsClientSecret(res.data);
            }
            this.formGroup.patchValue(this.clientData);
            if (this.clientData.publicClient) {
              this.formGroup.get('serviceAccountsEnabled')?.disable();
            }
          },
          error: () => {
            this.toastService.showError('Lỗi lấy dữ liệu client', 'Lỗi');
          },
        });
    }
  }

  onRefresh() {
    if (this.clientData) {
      this.formGroup.patchValue(this.clientData);
    }
  }

  onBack() {
    this.location.back();
  }

  saveData() {
    if (this.clientService && this.id) {
      this.clientService.update(this.id, this.formGroup.getRawValue()).subscribe({
        next: () => {
          this.toastService.showSuccess('Cập nhật thành công', 'Thành công');
          this.getClient();
        },
        error: () => {
          this.toastService.showError('Cập nhật thất bại', 'Lỗi');
        },
      });
    }
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
