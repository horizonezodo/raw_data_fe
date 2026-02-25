import { Component, Input } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'lib-form-field',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './form-field.component.html',
  styleUrls: ['./form-field.component.scss'],
})
export class FormFieldComponent {
  @Input() label = '';
  @Input() for?: string;
  @Input() control?: AbstractControl | null;
  @Input() labelWidth = '100px';
  @Input() errorMap: Record<string, string> = {};

  // boolean attribute safe for strictTemplates
  private _required = false;
  @Input()
  set required(v: boolean | string | null | undefined) {
    this._required =
      v !== null && v !== undefined && v !== false && v !== 'false';
  }
  get required() {
    return this._required;
  }

  private _labelRight = false;
  @Input()
  set labelRight(v: boolean | string | null | undefined) {
    this._labelRight =
      v !== null && v !== undefined && v !== false && v !== 'false';
  }
  get labelRight() {
    return this._labelRight;
  }

  get showError(): boolean {
    return (
      !!this.control &&
      this.control.invalid &&
      (this.control.touched || this.control.dirty)
    );
  }

  get firstErrorKey(): string | null {
    if (!this.control?.errors) return null;
    return Object.keys(this.control.errors)[0] ?? null;
  }

  get errorMessage(): string {
    if (!this.control?.errors || !this.firstErrorKey) return '';
    const key = this.firstErrorKey;
    const err = this.control.errors[key];
    if (this.errorMap[key]) return this.errorMap[key];
    const messages: Record<string, string> = {
      required: 'Trường này là bắt buộc.',
      minlength: `Cần ít nhất ${err?.requiredLength} ký tự.`,
      maxlength: `Không được vượt quá ${err?.requiredLength} ký tự.`,
      email: 'Địa chỉ email không hợp lệ.',
      pattern: 'Giá trị không đúng định dạng.',
      min: `Giá trị phải ≥ ${err?.min}.`,
      max: `Giá trị phải ≤ ${err?.max}.`,
    };
    return messages[key] || 'Giá trị không hợp lệ.';
  }
}
