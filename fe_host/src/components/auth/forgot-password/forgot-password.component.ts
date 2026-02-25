import { Component, inject, OnInit, ViewChild } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CaptchaComponent } from '../captcha/captcha.component';
import { ToastService } from '@epas/core';

@Component({
  selector: 'lib-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss'],
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule, CaptchaComponent],
})
export class ForgotPasswordComponent implements OnInit {
  @ViewChild(CaptchaComponent) captchaRef!: CaptchaComponent;
  resetForm!: FormGroup;
  isSuccess = false;

  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);

  ngOnInit(): void {
    this.initForm();
  }

  initForm() {
    this.resetForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  async submit() {
    const isValid = await this.captchaRef.validateCaptcha();
    if (!isValid) {
      this.toastService.showError('Mã Captcha không chính xác', 'Cảnh báo');
      return;
    }
    if (this.resetForm.valid) {
      this.isSuccess = true;
    }
  }

  goBack() {
    this.router.navigate(['/auth/login']);
  }

  resendEmail() {
    this.toastService.showSuccess('Đã gửi lại email thành công', 'Success');
  }
}
