import { Directive, ElementRef, HostListener, forwardRef } from "@angular/core";
import { NG_VALUE_ACCESSOR, ControlValueAccessor } from "@angular/forms";

@Directive({
  selector: "[formatNumber]",
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FormatNumberDirective),
      multi: true
    }
  ]
})
export class FormatNumberDirective implements ControlValueAccessor {
  private readonly regex = /^\d*,?\d*$/;

  private onChange = (_: any) => {};
  private onTouched = () => {};

  constructor(private el: ElementRef<HTMLInputElement>) {}

  // Khi set value từ code
  writeValue(value: any): void {
    if (value == null || value === '') {
      this.el.nativeElement.value = '';
      return;
    }
    const raw = value.toString().replace(/\./g, '').replace(',', '.');
    const num = Number(raw);
    this.el.nativeElement.value = isNaN(num) ? value : num.toLocaleString('vi-VN');
  }

  registerOnChange(fn: any): void { this.onChange = fn; }
  registerOnTouched(fn: any): void { this.onTouched = fn; }


  setDisabledState(isDisabled: boolean): void {
    this.el.nativeElement.disabled = isDisabled;
  }

  @HostListener("input", ["$event"])
  onInput(event: any) {
    const input = event.target as HTMLInputElement;
    let value = input.value;


    if (!this.regex.test(value)) {
      value = value.replace(/[^\d.,]/g, "");
    }


    if (value.startsWith("-")) {
      value = value.substring(1);
    }


    const raw = value.replace(/\./g, '').replace(',', '.');
    const num = Number(raw);
    input.value = isNaN(num) ? value : num.toLocaleString('vi-VN');


    this.onChange(isNaN(num) ? null : num);
  }


  @HostListener("keypress", ["$event"])
  onKeyPress(event: KeyboardEvent) {
    const allowedChars = /[\d,]/;
    const key = event.key;
    if (!allowedChars.test(key)) {
      event.preventDefault();
    }
    if (key === "," && this.el.nativeElement.value.includes(",")) {
      event.preventDefault();
    }
  }

  @HostListener("blur")
  onBlur() {
    this.onTouched();
  }
}
