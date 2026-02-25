import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule, NgClass } from '@angular/common';

@Component({
  selector: 'lib-card-flex',
  templateUrl: './card-flex.component.html',
  styleUrls: ['./card-flex.component.scss'],
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    NgClass
  ],
  standalone: true
})
export class CardFlexComponent {
  @Output() onActionClick = new EventEmitter<boolean>();

  @Input() marginDefault = false;
  @Input() title = "";
  @Input() subTitle = "";
  @Input() className = "";
  @Input() icon = '';
  @Input() iconColor = 'primary';
  @Input() iconAction = '';
  @Input() iconActionColor = 'warn';
  @Input() disabledIconAction = false;
  @Input() debounceTime = 200;
  @Input() sizeLabel = 'sm';
  @Input() hasCheckBox = false;
  @Input() modelCheckBox?: boolean | unknown;
  @Input() disabled = false;

  constructor(
  ) { }

}
