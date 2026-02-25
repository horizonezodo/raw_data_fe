import { Component, OnInit, ViewChild } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { ToastService } from '@mfe/service-common';
import { CaptchaComponent } from '../captcha/captcha.component';

@Component({
  selector: 'lib-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss'],
})
export class ForgotPasswordComponent implements OnInit {
  @ViewChild(CaptchaComponent) captchaComponent: CaptchaComponent;

  resetForm: FormGroup;
  captchaControl = new FormControl('');
  isSuccess = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  initForm() {
    this.resetForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  onCaptchaValidated(isValid: boolean) {
    if (!isValid) {
      this.toastService.showError('Mã Captcha không chính xác', 'Error');
      this.captchaComponent.refreshCaptcha();
      return;
    }
    if (this.resetForm.valid) {
      // Reset captcha trước khi gọi API
      this.captchaComponent.refreshCaptcha();
      try {
        // TODO: Implement reset password logic
        console.log('Reset password for:', this.resetForm.value.email);
        this.isSuccess = true;
      } catch (error) {
        this.toastService.showError('Có lỗi xảy ra, vui lòng thử lại', 'Error');
      }
    }
  }

  submit() {
    if (this.captchaComponent) {
      this.captchaComponent.validateCaptcha();
    }
  }

  goBack() {
    this.router.navigate(['/auth/login']);
  }

  resendEmail() {
    try {
      // TODO: Implement resend email logic
      console.log('Resend email for:', this.resetForm.value.email);
      this.toastService.showSuccess('Đã gửi lại email thành công', 'Success');
    } catch (error) {
      this.toastService.showError('Có lỗi xảy ra, vui lòng thử lại', 'Error');
    }
  }
}
