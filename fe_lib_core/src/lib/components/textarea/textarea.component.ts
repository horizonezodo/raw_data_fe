import { Component, forwardRef, Input, OnInit } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'lib-textarea',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './textarea.component.html',
  styleUrl: './textarea.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TextareaComponent),
      multi: true,
    },
  ],
})
export class TextareaComponent implements ControlValueAccessor, OnInit {
  @Input() placeholder = '';
  @Input() maxLength = 512;
  @Input() rows = 4;
  @Input() disabled = false;
  @Input() readonly = false;
  @Input() required = false;

  value = '';
  currentLength = 0;

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private onChange = (_value: string) => {
    // noop - will be assigned by registerOnChange
  };
  private onTouched = () => {
    // noop - will be assigned by registerOnTouched
  };

  ngOnInit(): void {
    if (this.value) {
      this.currentLength = this.value.length;
    }
  }

  onInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.value = target.value;
    this.currentLength = this.value.length;
    this.onChange(this.value);
  }

  onBlur(): void {
    this.onTouched();
  }

  // ControlValueAccessor implementation
  writeValue(value: string): void {
    this.value = value || '';
    this.currentLength = this.value.length;
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  get remainingChars(): number | null {
    return this.maxLength ? this.maxLength - this.currentLength : null;
  }

  get isNearLimit(): boolean {
    return this.maxLength ? this.currentLength >= this.maxLength * 0.9 : false;
  }

  get isOverLimit(): boolean {
    return this.maxLength ? this.currentLength > this.maxLength : false;
  }
}
