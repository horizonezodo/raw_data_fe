import { Component, ElementRef, forwardRef, ViewChild } from '@angular/core';
import { NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';

@Component({
  selector: 'lib-input-time',
  standalone: true,
  templateUrl: './input-time.component.html',
  styleUrls: ['./input-time.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputTimeComponent),
      multi: true,
    },
  ],
})
export class InputTimeComponent implements ControlValueAccessor {
  @ViewChild('timeInput') timeInput!: ElementRef;
  time: string = '';
  disabled = false;

  onChange = (value: string) => { };
  onTouched = () => { };

  get formattedTime(): string {
    return this.time;
  }

  writeValue(value: string): void {
    if (!this.disabled) {
      this.time = value || '00:00:00';
    } else {
      this.time = '';
    }
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    if (isDisabled) {
      this.time = '';
    } else if (!this.time) {
      this.time = '00:00:00';
    }
    this.onChange(this.time);
  }

  onInputChange(event: any): void {
    if (this.disabled) return;

    const value = event.target.value;
    const validFormat = /^\d{2}:\d{2}:\d{2}$/;
    if (!validFormat.test(value)) {
      event.target.value = this.time;
      return;
    }
    this.time = value;
    this.onChange(this.time);
  }

  onKeydown(event: KeyboardEvent): void {
    if (this.disabled) {
      event.preventDefault();
      return;
    }

    const input = this.timeInput.nativeElement;
    const position = input.selectionStart;

    if (!/^[0-9]$/.test(event.key) && !['ArrowLeft', 'ArrowRight', 'Backspace', 'Delete', 'Tab'].includes(event.key)) {
      event.preventDefault();
      return;
    }

    if ((event.key === 'Backspace' && (position === 3 || position === 6)) ||
      (event.key === 'Delete' && (position === 2 || position === 5))) {
      event.preventDefault();
      return;
    }

    if (/^[0-9]$/.test(event.key)) {
      const timeParts = this.time.split(':');
      let [hours, minutes, seconds] = timeParts.map(Number);

      if (position <= 1) {
        hours = this.replaceAt(hours, position, event.key);
        hours = Math.min(Math.max(hours, 0), 23);
        timeParts[0] = String(hours).padStart(2, '0');
      } else if (position >= 3 && position <= 4) {
        minutes = this.replaceAt(minutes, position - 3, event.key);
        minutes = Math.min(Math.max(minutes, 0), 59);
        timeParts[1] = String(minutes).padStart(2, '0');
      } else if (position >= 6 && position <= 7) {
        seconds = this.replaceAt(seconds, position - 6, event.key);
        seconds = Math.min(Math.max(seconds, 0), 59);
        timeParts[2] = String(seconds).padStart(2, '0');
      }

      this.time = timeParts.join(':');
      this.onChange(this.time);
      event.preventDefault();

      setTimeout(() => {
        let newPosition = position + 1;
        if (newPosition === 2 || newPosition === 5) {
          newPosition++;
        }
        input.setSelectionRange(newPosition, newPosition);
      });
    }
  }

  private replaceAt(value: number, index: number, newChar: string): number {
    const valueStr = String(value).padStart(2, '0');
    const newValue = valueStr.substring(0, index) + newChar + valueStr.substring(index + 1);
    return Number(newValue);
  }

  selectSegment(): void {
    if (this.disabled) return;

    const input = this.timeInput.nativeElement;
    const position = input.selectionStart;
    let start = 0, end = 2;

    if (position >= 6) {
      start = 6;
      end = 8;
    } else if (position >= 3) {
      start = 3;
      end = 5;
    }

    input.setSelectionRange(start, end);
  }

  increment(): void {
    if (this.disabled) return;
    this.updateTime(1);
  }

  decrement(): void {
    if (this.disabled) return;
    this.updateTime(-1);
  }

  private updateTime(step: number): void {
    const timeParts = this.time.split(':').map(Number);
    const input = this.timeInput.nativeElement;
    const position = input.selectionStart;

    let [hours, minutes, seconds] = timeParts;

    if (position >= 6) {
      seconds = (seconds + step + 60) % 60;
    } else if (position >= 3) {
      minutes = (minutes + step + 60) % 60;
    } else {
      hours = (hours + step + 24) % 24;
    }

    this.time = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    this.onChange(this.time);

    setTimeout(() => {
      input.setSelectionRange(position, position);
    });
  }
}