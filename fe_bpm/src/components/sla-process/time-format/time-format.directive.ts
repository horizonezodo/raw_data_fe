import { Directive, ElementRef, HostListener, Input } from '@angular/core';

@Directive({
  selector: '[appFormatTime]',
})
export class FormatTimeDirective {
  @Input('appFormatTime') unit: 'h' | 'm' | 's' = 'm'; // mặc định là phút

  private rawValue: string = '';

  constructor(private readonly el: ElementRef<HTMLInputElement>) {}

  @HostListener('focus')
  onFocus() {
    this.el.nativeElement.value = this.rawValue; // Khi focus: hiển thị lại số gốc để sửa
  }

  @HostListener('blur')
  onBlur() {
    this.rawValue = this.el.nativeElement.value;
    const val = Number.parseFloat(this.rawValue);
    if (!Number.isNaN(val)) {
      let formatted = '';
      if (this.unit === 'h') formatted = `${val} giờ`;
      else if (this.unit === 'm') formatted = `${val} phút`;
      else if (this.unit === 's') formatted = `${val} giây`;
      this.el.nativeElement.value = formatted;
    }
  }
}
