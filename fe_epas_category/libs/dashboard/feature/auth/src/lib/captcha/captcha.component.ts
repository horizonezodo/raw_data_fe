import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ChangeDetectorRef,
  ViewChild,
  ElementRef,
  AfterViewInit,
} from '@angular/core';
import { FormControl } from '@angular/forms';
import { Setting, SettingService } from 'admin/data-access';
import {
  SETTING_CODE,
  CAPTCHA_DEFAULT,
  CAPTCHA_COMPARISON,
} from 'dashboard-constants';

@Component({
  selector: 'lib-captcha',
  templateUrl: './captcha.component.html',
  styleUrls: ['./captcha.component.scss'],
})
export class CaptchaComponent implements OnInit {
  @Input() inputControl: FormControl = new FormControl('');
  @Output() captchaValidated = new EventEmitter<boolean>();
  @ViewChild('captchaCanvas', { static: false })
  captchaCanvas!: ElementRef<HTMLCanvasElement>;

  captchaCode: string = '';
  captchaSettings: any = {};
  isCaptchaEnabled: boolean = true;

  constructor(
    private settingService: SettingService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadSettingCaptcha();
  }

  loadSettingCaptcha() {
    this.settingService.getCaptchaSetting().subscribe({
      next: (res) => {
        console.log('Captcha settings loaded:', res);
        // Chuyển đổi array settings thành object để dễ sử dụng
        res.forEach((setting: Setting) => {
          this.captchaSettings[setting.settingCode] = setting.settingValue;
        });

        // Kiểm tra IS_APPLY setting
        const isApply = this.captchaSettings[SETTING_CODE.CAPTCHA.IS_APPLY];
        this.isCaptchaEnabled = isApply === CAPTCHA_COMPARISON.IS_APPLY_TRUE;

        // Nếu captcha bị tắt, emit true để cho phép submit
        if (!this.isCaptchaEnabled) {
          this.captchaValidated.emit(true);
        } else {
          // Nếu captcha được bật, generate captcha với settings đã load
          this.generateCaptcha();
        }

        // Force change detection
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.log('Không lấy được dữ liệu captcha setting', error);
        // Nếu lỗi, mặc định bật captcha và generate với default settings
        this.isCaptchaEnabled = true;
        this.generateCaptcha();

        // Force change detection
        this.cdr.detectChanges();
      },
    });
  }

  generateCaptcha() {
    // Sử dụng settings nếu có, nếu không thì dùng giá trị mặc định từ constants
    const length =
      this.captchaSettings[SETTING_CODE.CAPTCHA.LENGTH] ||
      CAPTCHA_DEFAULT.LENGTH;
    const dataType =
      this.captchaSettings[SETTING_CODE.CAPTCHA.DATA_TYPE] ||
      CAPTCHA_DEFAULT.DATA_TYPE;

    let chars = '0123456789';
    if (dataType === CAPTCHA_COMPARISON.MIX_DATA) {
      chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    } else if (dataType === CAPTCHA_COMPARISON.ALPHA) {
      chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    }
    // Nếu dataType là 'Numberic' thì giữ nguyên chars = '0123456789'

    let captcha = '';
    for (let i = 0; i < length; i++) {
      captcha += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    this.captchaCode = captcha;

    // Render captcha lên canvas
    this.renderCaptchaOnCanvas();

    // Force change detection
    this.cdr.detectChanges();
  }

  renderCaptchaOnCanvas() {
    if (!this.captchaCanvas?.nativeElement) return;

    const canvas = this.captchaCanvas.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Set background
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add noise dots
    for (let i = 0; i < 50; i++) {
      ctx.fillStyle = `rgba(${Math.random() * 100}, ${Math.random() * 100}, ${
        Math.random() * 100
      }, 0.3)`;
      ctx.fillRect(
        Math.random() * canvas.width,
        Math.random() * canvas.height,
        1,
        1
      );
    }

    // Add noise lines
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = `rgba(${Math.random() * 100}, ${Math.random() * 100}, ${
        Math.random() * 100
      }, 0.2)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.stroke();
    }

    // Draw captcha text
    const fontSize = 20;
    const fontFamily = 'Arial, sans-serif';

    // Tính toán khoảng cách tự động dựa trên số ký tự
    const padding = 12; // Khoảng cách từ mép
    const availableWidth = canvas.width - padding * 2;
    const charSpacing = availableWidth / this.captchaCode.length;

    const startX = padding + charSpacing / 2; // Bắt đầu từ giữa khoảng cách đầu tiên
    const startY = canvas.height / 2 + fontSize / 3;

    // Draw each character with random rotation and color
    for (let i = 0; i < this.captchaCode.length; i++) {
      const char = this.captchaCode[i];
      const charX = startX + i * charSpacing;
      const charY = startY + (Math.random() - 0.5) * 6; // Giảm vertical offset

      ctx.save();
      ctx.translate(charX, charY);
      ctx.rotate((Math.random() - 0.5) * 0.4); // Tăng rotation angle từ 0.2 lên 0.4

      // Random color for each character
      const colors = [
        '#2c3e50',
        '#e74c3c',
        '#3498db',
        '#f39c12',
        '#9b59b6',
        '#1abc9c',
      ];
      ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
      ctx.font = `bold ${fontSize}px ${fontFamily}`;
      ctx.fillText(char, 0, 0);

      ctx.restore();
    }
  }

  refreshCaptcha() {
    this.generateCaptcha();
    this.inputControl.setValue('');
  }

  validateCaptcha() {
    // Nếu captcha bị tắt, luôn trả về true
    if (!this.isCaptchaEnabled) {
      this.captchaValidated.emit(true);
      return true;
    }

    const userInput = this.inputControl.value;
    const caseSensitive =
      this.captchaSettings[SETTING_CODE.CAPTCHA.CASE_SENSITIVE] ||
      CAPTCHA_DEFAULT.CASE_SENSITIVE;

    let isValid: boolean;
    if (caseSensitive === CAPTCHA_COMPARISON.UPPERCASE) {
      // Chỉ so sánh chữ hoa
      isValid = userInput?.toUpperCase() === this.captchaCode.toUpperCase();
    } else if (caseSensitive === CAPTCHA_COMPARISON.LOWERCASE) {
      // Chỉ so sánh chữ thường
      isValid = userInput?.toLowerCase() === this.captchaCode.toLowerCase();
    } else {
      // Mix hoặc mặc định: so sánh chính xác
      isValid = userInput === this.captchaCode;
    }

    this.captchaValidated.emit(isValid);
    return isValid;
  }
}
