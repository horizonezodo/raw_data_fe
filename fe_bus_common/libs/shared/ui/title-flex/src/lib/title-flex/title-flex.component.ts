import { Component, Input, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'lib-title-flex',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './title-flex.component.html',
  styleUrls: ['./title-flex.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class TitleFlexComponent {
  @Input() title = '';
  @Input() subtitle = ""
}
