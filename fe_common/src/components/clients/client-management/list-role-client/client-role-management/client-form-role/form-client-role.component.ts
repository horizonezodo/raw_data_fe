import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';
import { ReplaySubject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { BtnComponent, ToastService } from '@epas/core';

@Component({
  selector: 'app-form-client-role',
  imports: [ReactiveFormsModule, CommonModule, MatFormFieldModule, MatInputModule, BtnComponent],
  templateUrl: './form-client-role.component.html',
  styleUrls: ['./form-client-role.component.scss'],
})
export class FormClientRoleComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly toastService = inject(ToastService);
  private readonly dialogRef = inject(MatDialogRef<FormClientRoleComponent>);
  public id = inject(MAT_DIALOG_DATA) as string;
  private readonly clientRoleService: any = null;

  formGroup!: FormGroup;
  disable = false;
  private readonly destroyed$ = new ReplaySubject<boolean>(1);

  ngOnInit() {
    this.initForm();
  }

  initForm() {
    this.formGroup = this.fb.group({
      roleName: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
    });
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  saveData() {
    if (this.formGroup.invalid || !this.clientRoleService) {
      return;
    }
    const role = this.formGroup.getRawValue();
    role.id = this.id;
    this.clientRoleService
      .create(role)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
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

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
