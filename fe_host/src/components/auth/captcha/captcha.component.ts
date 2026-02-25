import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { MatIconModule } from '@angular/material/icon';
import { ToastService } from '@epas/core';

import { CaptchaService } from '../../../services';

@Component({
  selector: 'app-captcha',
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './captcha.component.html',
  styleUrl: './captcha.component.scss',
})
export class CaptchaComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly toastService = inject(ToastService);
  private readonly captchaService = inject(CaptchaService);

  private captchaToken: string | null = null;
  captchaImgUrl: SafeUrl | null = null;
  loading = false;
  validating = false;
  captchaValue = '';

  ngOnInit() {
    this.loadCaptcha();
  }

  loadCaptcha() {
    this.loading = true;
    this.captchaService.getCaptchaImage().subscribe({
      next: (res) => {
        this.captchaImgUrl = this.sanitizer.bypassSecurityTrustUrl(
          'data:image/png;base64,' + res.image,
        );
        this.captchaToken = res.token;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.captchaImgUrl = null;
        this.captchaToken = null;
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
    this.captchaValue = '';
  }

  refreshCaptcha() {
    this.loadCaptcha();
  }

  /**
   * Trả về payload captcha hiện tại để gửi kèm request đăng nhập
   */
  getCaptchaPayload(): { code: string; token: string } | null {
    if (!this.captchaValue || !this.captchaToken) {
      return null;
    }
    return { code: this.captchaValue, token: this.captchaToken };
  }

  validateCaptcha(): Promise<boolean> {
    this.validating = true;
    return new Promise((resolve) => {
      const code = this.captchaValue;
      if (!code || !this.captchaToken) {
        this.validating = false;
        resolve(false);
        return;
      }
      this.captchaService.verifyCaptcha(code, this.captchaToken).subscribe({
        next: (res) => {
          this.validating = false;
          if (res.status === 200) {
            if (res.data === true) {
              resolve(res.data);
            } else {
              resolve(res.data);
              this.toastService.showError('Mã captcha không chính xác', 'Cảnh báo!');
            }
          }
          this.refreshCaptcha();
        },
        error: () => {
          this.validating = false;
          this.toastService.showError(
            'Có lỗi trong quá trình xác thực captcha, vui lòng thử lại',
            'Thất bại!',
          );
          this.refreshCaptcha();
          resolve(false);
        },
      });
    });
  }
}
