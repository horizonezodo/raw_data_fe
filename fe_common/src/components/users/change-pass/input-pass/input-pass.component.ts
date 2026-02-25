import { SecurityConfig } from '@/interfaces/setting.interface';
import { Component, Input } from '@angular/core';
import { FormFieldComponent } from '@epas/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-input-pass',
  imports: [CommonModule, ReactiveFormsModule, FormFieldComponent, MatIconModule],
  templateUrl: './input-pass.component.html',
  styleUrl: './input-pass.component.scss',
})
export class InputPassComponent {
  @Input() passwordPolicy: SecurityConfig = {};
  @Input() formGroup!: FormGroup;
  @Input() labelWidth = '170px';
  @Input() labelRight = false;

  showPassword = false;

  togglePassword() {
    this.showPassword = !this.showPassword;
  }
}
