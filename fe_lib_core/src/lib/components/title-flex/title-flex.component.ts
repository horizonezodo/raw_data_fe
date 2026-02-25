import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'lib-title-flex',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './title-flex.component.html',
  styleUrl: './title-flex.component.scss',
})
export class TitleFlexComponent {
  @Input() title = '';
  @Input() subtitle = '';
}
