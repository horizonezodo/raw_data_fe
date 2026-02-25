import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';


@Component({
  selector: 'btn',
  standalone: true,
  imports: [CommonModule, MatIconModule, NgbTooltipModule, MatProgressSpinnerModule],
  templateUrl: './btn.component.html',
  styleUrls: ['./btn.component.scss'],
})
export class BtnComponent {
  @Input() class: string = '';
  @Input() width: string = '';
  @Input() type: 'normal' | 'light' | 'outline' = 'normal';
  @Input() size: 'sm' | 'md' | 'lg' = 'sm';
  @Input() tooltip: string = '';
  @Input() color:
    | 'primary'
    | 'secondary'
    | 'success'
    | 'danger'
    | 'warning'
    | 'info' = 'primary';
  @Input() customType: 'complete' | 'cancel' | 'back' | 'loan' | 'save' | 'add' | string;
  @Input() bgColorHex: string = '';
  @Input() colorTextHex: string = '';
  @Input() icon: string = '';
  @Input() disabled: boolean | string | null = null;
  @Input() isLoading: boolean | string | null = null;

  @Output() onClick = new EventEmitter<Event>();

  private customTypeMap: { [key: string]: { color: string; icon: string } } = {
    complete: { color: '#28a745', icon: 'check' },
    cancel: { color: '#dc3545', icon: 'close' },
    back: { color: '#ffc107', icon: 'arrow_back' },
    loan: { color: '#007bff', icon: 'description' },
    save: { color: '#17a2b8', icon: 'save' },
    add: { color: '#007bff', icon: 'add' },
  };

  ngOnClick(event: Event) {
    if (!this.disabled) {
      this.onClick.emit(event);
    }
  }

  get isDisabled(): boolean {
    return this.disabled !== null && this.disabled !== false;
  }

  getTextClasses(): string[] {
    const classes = [''];
    if (this.size === 'sm') {
      classes.push('text-sm');
    } else if (this.size === 'md') {
      classes.push('text-md');
    } else if (this.size === 'lg') {
      classes.push('text-lg');
    }
    return classes;
  }

  getButtonClasses(): string[] {
    const classes: string[] = [];

    if (!this.bgColorHex && !this.customType) {
      classes.push(`btn-${this.color}`);
    }

    if (this.type === 'light') {
      classes.push(`btn-light-${this.color}`);
    } else if (this.type === 'outline') {
      classes.push(`btn-outline-${this.color}`);
    }

    if (this.size === 'sm') {
      classes.push('btn-sm');
    } else if (this.size === 'md') {
      classes.push('btn-md');
    } else if (this.size === 'lg') {
      classes.push('btn-lg');
    }

    return classes;
  }

  getIconClasses() {
    return {
      'icon-sm': this.size === 'sm',
      'icon-md': this.size === 'md',
      'icon-lg': this.size === 'lg',
    };
  }

  getIcon(): string {
    if (this.icon) {
      return this.icon;
    }
    if (this.customType && this.customTypeMap[this.customType]) {
      return this.customTypeMap[this.customType].icon;
    }
    return '';
  }

  getButtonClassList(): string[] {
    const classes = this.getButtonClasses();
    if (this.customType || this.bgColorHex) {
      // Thêm btn-custom khi có bgColorHex
      classes.push('btn-custom');
    }
    if (this.class) {
      classes.push(this.class);
    }
    return classes;
  }

  getCustomStyles(): { [key: string]: string } {
    const styles: { [key: string]: string } = {};

    let bgColor = this.bgColorHex;
    if (!bgColor && this.customType) {
      bgColor = this.customTypeMap[this.customType]?.color;
    }

    if (bgColor) {
      let hoverAdjustment = -20;
      if (this.type === 'light') {
        hoverAdjustment = 20;
      } else if (this.type === 'outline') {
        hoverAdjustment = -10;
      }

      styles['background-color'] = bgColor;
      styles['--hover-bg-color'] = this.lightenDarkenColor(
        bgColor,
        hoverAdjustment
      );

      if (this.type === 'outline') {
        styles['border'] = `1px solid ${bgColor}`;
        styles['background-color'] = 'transparent';
        styles['--hover-bg-color'] = bgColor;
      }
    }

    if (this.customType === 'back') {
      styles['color'] = '#000';
      styles['--hover-text-color'] = '#333';
    } else if (this.colorTextHex) {
      let textHoverAdjustment = 20;
      if (this.type === 'light') {
        textHoverAdjustment = -10;
      }
      styles['color'] = this.colorTextHex;
      styles['--hover-text-color'] = this.lightenDarkenColor(
        this.colorTextHex,
        textHoverAdjustment
      );
    } else if (this.customType && this.type !== 'outline') {
      styles['color'] = '#ffffff';
      styles['--hover-text-color'] = '#e0e0e0';
    } else if (this.type === 'outline' && bgColor) {
      styles['color'] = bgColor;
      styles['--hover-text-color'] = '#ffffff';
    }

    return styles;
  }

  lightenDarkenColor(col: string, amt: number): string {
    let usePound = false;
    if (col[0] === '#') {
      col = col.slice(1);
      usePound = true;
    }

    let num = parseInt(col, 16);
    let r = (num >> 16) + amt;
    if (r > 255) r = 255;
    else if (r < 0) r = 0;

    let g = ((num >> 8) & 0x00ff) + amt;
    if (g > 255) g = 255;
    else if (g < 0) g = 0;

    let b = (num & 0x0000ff) + amt;
    if (b > 255) b = 255;
    else if (b < 0) b = 0;

    return (
      (usePound ? '#' : '') +
      ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')
    );
  }
}
