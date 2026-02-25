import { Component, inject, OnInit } from '@angular/core';
import {
  AbstractControlOptions,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ToastService } from '@epas/core';

@Component({
  selector: 'lib-reset-password',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss'],
})
export class ResetPasswordComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);

  resetForm!: FormGroup;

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
      } as AbstractControlOptions
    );
  }

  passwordMatchValidator(g: FormGroup) {
    const newPassword = g.get('newPassword');
    const confirmPassword = g.get('confirmPassword');

    if (!newPassword || !confirmPassword) return null;

    return newPassword.value === confirmPassword.value ? null : { mismatch: true };
  }

  submit() {
    if (this.resetForm.valid) {
      try {
        this.toastService.showSuccess('Đổi mật khẩu thành công', 'Success');
        this.router.navigate(['/auth/login']);
      } catch {
        this.toastService.showError('Có lỗi xảy ra, vui lòng thử lại', 'Error');
      }
    }
  }

  goBack() {
    this.router.navigate(['/auth/login']);
  }
}
