import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ReplaySubject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { CommonModule } from '@angular/common';
import { ChoseUserComponent } from './chose-user/chose-user.component';
import { BtnComponent, FormFieldComponent, MODAL_SIZE, ToastService } from '@epas/core';
import { UserService } from '@/services/user.service';
import { InputPassComponent } from '../change-pass/input-pass/input-pass.component';
import { SettingService } from '@/services/setting.service';
import { SecurityConfig } from '@/interfaces/setting.interface';
import { buildPasswordValidators } from '@/utils/password-policy.util';

@Component({
  selector: 'app-add-user',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    BtnComponent,
    FormFieldComponent,
    InputPassComponent,
  ],
  templateUrl: './add-user.component.html',
  styleUrl: './add-user.component.scss',
})
export class AddUserComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialogRef = inject(MatDialogRef<AddUserComponent>);
  private readonly dialog = inject(MatDialog);
  private readonly settingService = inject(SettingService);

  formGroup!: FormGroup;
  passwordPolicy: SecurityConfig = {};
  passwordPolicyLoaded = false;

  private readonly destroyed$ = new ReplaySubject<boolean>(1);
  emailRegex = String.raw`^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`;
  passwordRegex = '^[a-zA-Z0-9]+$';

  initForm() {
    this.formGroup = this.fb.group({
      username: ['', [Validators.required, Validators.pattern(/^\S+$/)]],
      password: ['', [Validators.required]],
      email: ['', Validators.pattern(this.emailRegex)],
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      enabled: [true, [Validators.minLength(2)]],
    });
  }

  ngOnInit(): void {
    this.initForm();
    this.loadSettingPassword();
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  openModalChoseUser() {
    const dialogRef = this.dialog.open(ChoseUserComponent, {
      ...MODAL_SIZE.LARGE,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res && res.length > 0) {
          const selectedUser = res[0];
          this.formGroup.get('username')?.setValue(selectedUser.userId);
          this.formGroup.get('email')?.setValue(selectedUser.email);
          if (selectedUser.employeeName) {
            const parts = selectedUser.employeeName.trim().split(/\s+/);
            if (parts.length >= 2) {
              const lastName = parts.pop()!;
              const firstName = parts.join(' ');
              this.formGroup.get('firstName')?.setValue(firstName);
              this.formGroup.get('lastName')?.setValue(lastName);
            } else {
              this.formGroup.get('firstName')?.setValue(selectedUser.employeeName);
              this.formGroup.get('lastName')?.setValue(selectedUser.employeeName);
            }
            this.cdr.detectChanges();
          }
        }
      },
    });
  }

  private applyPasswordPolicy(policy: SecurityConfig) {
    const validators = buildPasswordValidators(policy);
    this.formGroup.get('password')?.setValidators(validators);
    this.formGroup.get('password')?.updateValueAndValidity();
  }

  private loadSettingPassword(): void {
    this.settingService.getSecurityConfig().subscribe({
      next: (config: SecurityConfig) => {
        this.passwordPolicy = config || {};
        this.passwordPolicyLoaded = true;
        this.applyPasswordPolicy(this.passwordPolicy);
      },
      error: () => {
        this.passwordPolicy = {};
        this.passwordPolicyLoaded = true;
        this.applyPasswordPolicy(this.passwordPolicy);
      },
    });
  }

  saveData() {
    console.log('formGroup', this.formGroup.getRawValue());
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }
    this.userService
      .create(this.formGroup.getRawValue())
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.toastService.showSuccess('Khởi tạo user thành công', 'Thành công');
          this.closeModal(true);
        },
        error: (err: { error: { message: string } }) => {
          this.toastService.showError(err.error.message, 'Lỗi');
        },
      });
  }

  closeModal(ok: boolean) {
    this.dialogRef.close(ok);
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
