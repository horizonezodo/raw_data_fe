import { Component, Input, Output, EventEmitter } from '@angular/core';
import { ThemePalette } from '@angular/material/core';
import { NgClass, NgIf, NgSwitch, NgSwitchCase } from '@angular/common';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'button-flex',
  templateUrl: './button-flex.component.html',
  styleUrls: ['./button-flex.component.scss'],
  standalone: true,
  imports: [
    NgClass,
    MatTooltipModule,
    MatButtonModule,
    NgSwitch,
    NgIf,
    NgSwitchCase,
    MatIconModule,
  ],
})
export class ButtonFlexComponent {
  @Input() type: string = 'basic'; // Loại button ('mat-button', 'mat-raised-button', 'mat-stroked-button', 'mat-flat-button')
  @Input() size: string = '';
  @Input() tooltip: string = '';
  @Input() disabled: boolean = false;
  @Input() color: ThemePalette; //accent, primary, warn
  @Input() icon: string = '';
  @Input() text: string = 'Button';

  @Output() onClick = new EventEmitter<Event>();

  ngOnClick(event: Event) {
    if (!this.disabled) {
      this.onClick.emit(event);
    }
  }
}
