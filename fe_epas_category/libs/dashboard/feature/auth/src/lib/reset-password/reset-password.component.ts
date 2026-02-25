import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastService } from '@mfe/service-common';

@Component({
  selector: 'lib-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss'],
})
export class ResetPasswordComponent implements OnInit {
  resetForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  initForm() {
    this.resetForm = this.fb.group(
      {
        currentPassword: ['', Validators.required],
        newPassword: ['', Validators.required],
        confirmPassword: ['', Validators.required],
      },
      {
        validator: this.passwordMatchValidator,
      }
    );
  }

  passwordMatchValidator(g: FormGroup) {
    const newPassword = g.get('newPassword');
    const confirmPassword = g.get('confirmPassword');

    if (!newPassword || !confirmPassword) return null;

    return newPassword.value === confirmPassword.value
      ? null
      : { mismatch: true };
  }

  submit() {
    if (this.resetForm.valid) {
      try {
        // TODO: Implement reset password logic
        console.log('Reset password:', this.resetForm.value);
        this.toastService.showSuccess('Đổi mật khẩu thành công', 'Success');
        this.router.navigate(['/auth/login']);
      } catch (error) {
        this.toastService.showError('Có lỗi xảy ra, vui lòng thử lại', 'Error');
      }
    }
  }

  goBack() {
    this.router.navigate(['/auth/login']);
  }
}
