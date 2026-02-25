import { Component, Input } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'errors-flex',
  templateUrl: './errors-flex.component.html',
  styleUrls: ['./errors-flex.component.scss'],
  imports: [
    CommonModule,
    MatInputModule
  ],
  standalone: true
})
export class ErrorsFlexComponent {
  @Input() control!: FormControl;
  @Input() label = '';
}
