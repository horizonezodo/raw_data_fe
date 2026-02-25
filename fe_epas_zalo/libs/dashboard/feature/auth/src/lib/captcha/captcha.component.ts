import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'lib-captcha',
  templateUrl: './captcha.component.html',
  styleUrls: ['./captcha.component.scss']
})
export class CaptchaComponent implements OnInit {
  @Input() inputControl: FormControl = new FormControl('');
  @Output() captchaValidated = new EventEmitter<boolean>();

  captchaCode: string = '';

  ngOnInit() {
    this.generateCaptcha();
  }

  generateCaptcha() {
    const chars = '0123456789';
    let captcha = '';
    for (let i = 0; i < 4; i++) {
      captcha += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    this.captchaCode = captcha;
  }

  refreshCaptcha() {
    this.generateCaptcha();
    this.inputControl.setValue('');
  }

  validateCaptcha() {
    const isValid = this.inputControl.value === this.captchaCode;
    this.captchaValidated.emit(isValid);
    return isValid;
  }
}
