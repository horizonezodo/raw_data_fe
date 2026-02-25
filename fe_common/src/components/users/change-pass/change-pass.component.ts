import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { BtnComponent, FormFieldComponent, ToastService } from '@epas/core';
import { UserService } from '@/services/user.service';
import { SettingService } from '@/services/setting.service';
import { SecurityConfig } from '@/interfaces/setting.interface';
import { MatTooltipModule } from '@angular/material/tooltip';
import { InputPassComponent } from './input-pass/input-pass.component';
import { buildPasswordValidators } from '@/utils/password-policy.util';

@Component({
  selector: 'app-change-pass',
  imports: [
    MatTooltipModule,
    ReactiveFormsModule,
    CommonModule,
    BtnComponent,
    MatIconModule,
    FormFieldComponent,
    InputPassComponent,
  ],
  templateUrl: './change-pass.component.html',
  styleUrl: './change-pass.component.scss',
})
export class ChangePassComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly toastService = inject(ToastService);
  private readonly dialogRef = inject(MatDialogRef<ChangePassComponent>);
  private readonly settingService = inject(SettingService);
  public data = inject(MAT_DIALOG_DATA) as { userName: string };

  formGroup!: FormGroup;
  showPassword = false;
  showConfirmPassword = false;

  passwordPolicy: SecurityConfig = {};
  passwordPolicyLoaded = false;
  passwordPolicyErrors: string[] = [];

  ngOnInit(): void {
    // Khởi tạo form rỗng trước để tránh lỗi render
    this.formGroup = this.fb.group({
      userId: [this.data.userName],
      password: ['', Validators.required],
      checkpass: ['', Validators.required],
    });

    this.formGroup.valueChanges.subscribe(() => {
      this.passwordMatchValidator(this.formGroup);
    });

    this.formGroup.get('userId')?.disable();
    this.loadSettingPassword();
  }

  passwordMatchValidator(group: FormGroup) {
    const password = group.get('password')?.value;
    const checkpassControl = group.get('checkpass');

    if (!checkpassControl) return;

    const checkpass = checkpassControl.value;
    const currentErrors = checkpassControl.errors;

    if (!checkpass || password === checkpass) {
      // Xóa lỗi notMatch
      delete currentErrors?.['notMatch'];

      // Nếu không còn lỗi nào → set null, ngược lại set lỗi còn lại
      if (!currentErrors || Object.keys(currentErrors).length === 0) {
        checkpassControl.setErrors(null);
      } else {
        checkpassControl.setErrors(currentErrors);
      }
    } else {
      // Thêm lỗi notMatch
      checkpassControl.setErrors({
        ...currentErrors,
        notMatch: true,
      });
    }
  }

  private applyPasswordPolicy(policy: SecurityConfig) {
    const passwordValidators = buildPasswordValidators(policy);
    this.formGroup.get('password')?.setValidators(passwordValidators);
    this.formGroup.get('password')?.updateValueAndValidity();
    this.formGroup.get('checkpass')?.setValidators([Validators.required]);
    this.formGroup.get('checkpass')?.updateValueAndValidity();
  }

  private loadSettingPassword(): void {
    this.settingService.getSecurityConfig().subscribe({
      next: (config: SecurityConfig) => {
        this.passwordPolicy = config || {};
        this.passwordPolicyLoaded = true;
        this.applyPasswordPolicy(this.passwordPolicy);
        this.updatePasswordPolicyErrors();
      },
      error: () => {
        this.toastService.showError('Không thể tải cấu hình bảo mật', 'Lỗi!');
        this.passwordPolicy = {};
        this.passwordPolicyLoaded = true;
        this.applyPasswordPolicy(this.passwordPolicy);
        this.updatePasswordPolicyErrors();
      },
    });
  }

  updatePasswordPolicyErrors() {
    const errors: string[] = [];
    const value = this.formGroup?.get('password')?.value || '';
    const policy = this.passwordPolicy;
    if (policy.minLength && value.length < policy.minLength) {
      errors.push(`Mật khẩu tối thiểu ${policy.minLength} ký tự.`);
    }
    if (policy.requireLowerCase && !/[a-z]/.test(value)) {
      errors.push('Mật khẩu phải chứa ít nhất 1 chữ thường.');
    }
    if (policy.requireUpperCase && !/[A-Z]/.test(value)) {
      errors.push('Mật khẩu phải chứa ít nhất 1 chữ hoa.');
    }
    if (policy.requireDigit && !/\d/.test(value)) {
      errors.push('Mật khẩu phải chứa ít nhất 1 số.');
    }
    if (policy.requireSpecialChar && !/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(value)) {
      errors.push('Mật khẩu phải chứa ít nhất 1 ký tự đặc biệt.');
    }
    if (
      this.formGroup?.get('checkpass')?.value &&
      value !== this.formGroup?.get('checkpass')?.value
    ) {
      errors.push('Mật khẩu xác nhận không khớp.');
    }
    this.passwordPolicyErrors = errors;
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  closeModal() {
    this.dialogRef.close();
  }

  onSubmit() {
    this.updatePasswordPolicyErrors();

    if (this.passwordPolicyErrors.length > 0) {
      this.toastService.showWarning(this.passwordPolicyErrors.join('\n'), 'Cảnh báo!');
      return;
    }

    if (this.formGroup.invalid) {
      this.toastService.showWarning('Vui lòng nhập đầy đủ thông tin bắt buộc!', 'Cảnh báo');
      this.formGroup.markAllAsTouched();
      return;
    }
    const userId = this.formGroup.getRawValue().userId;
    const password = this.formGroup.getRawValue().password;

    this.userService.changePassword(userId, password).subscribe({
      next: () => {
        this.toastService.showSuccess('Đổi mật khẩu thành công', 'Thành công!');
        this.dialogRef.close();
      },
      error: () => {
        this.toastService.showError('Lỗi đổi mật khẩu', 'Lỗi!');
      },
    });
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  toggleCheckPassword() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }
}
