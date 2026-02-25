import { Component, inject, Input, OnDestroy, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ReplaySubject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';
import { FormClientComponent } from '../form-client.component';
import { FormFieldComponent, ToastService } from '@epas/core';
import { Client } from '@/interfaces/client.interface';

@Component({
  selector: 'app-general-setting',
  imports: [
    ReactiveFormsModule,
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    FormFieldComponent,
  ],
  templateUrl: './general-setting.component.html',
  styleUrls: ['./general-setting.component.scss'],
})
export class GeneralSettingComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly toastService = inject(ToastService);
  private readonly dialogRef = inject(MatDialogRef<FormClientComponent>);
  private readonly clientService: any = null;

  @Input() id!: string;
  formGroup!: FormGroup;
  clientData!: Client;
  disable = false;
  private readonly destroyed$ = new ReplaySubject<boolean>(1);

  ngOnInit() {
    this.getClient();
    this.initForm();
  }

  initForm() {
    this.formGroup = this.fb.group({
      protocol: ['OpenID Connect'],
      clientId: ['', [Validators.required, Validators.minLength(3)]],
      name: [''],
      description: [''],
    });
    this.formGroup.get('protocol')?.disable();
    if (this.clientData) {
      this.formGroup.patchValue(this.clientData);
    }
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
            this.formGroup.patchValue(this.clientData);
          },
          error: () => {
            this.toastService.showError('Lỗi lấy dữ liệu client', 'Lỗi');
          },
        });
    }
  }

  // saveData(data: ClientRq) {
  //   const data1 = this.formGroup.value;
  //   if (this.formGroup.invalid) {
  //     return;
  //   }
  //   this.clientService.create(data).pipe(takeUntil(this.destroyed$)).subscribe({
  //     next: () => {
  //       this.toastService.showSuccess('Thêm thành công', 'Thành công');
  //       this.closeModal();
  //     },
  //     error: () => {
  //       this.toastService.showError("Thêm thất bại", "Lỗi")
  //     }
  //   })
  // };

  saveData(): Client {
    return this.formGroup.value;
  }

  closeModal() {
    this.dialogRef.close(true);
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
