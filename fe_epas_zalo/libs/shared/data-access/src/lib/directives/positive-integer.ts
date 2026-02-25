import { Directive, HostListener } from '@angular/core';

@Directive({
  selector: '[appPositiveIntegerOnly]',
})
export class PositiveIntegerOnlyDirective {
  @HostListener('keypress', ['$event'])
  onKeyPress(event: KeyboardEvent) {
    const charCode = event.key.charCodeAt(0);
    // Chỉ cho phép số (0-9)
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
    }
  }

  @HostListener('paste', ['$event'])
  onPaste(event: ClipboardEvent) {
    const pastedText = event.clipboardData?.getData('text') || '';
    // Ngăn dán nếu không phải số nguyên dương
    if (!/^[0-9]+$/.test(pastedText)) {
      event.preventDefault();
    }
  }
}