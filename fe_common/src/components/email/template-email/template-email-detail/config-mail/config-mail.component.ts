import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormFieldComponent, TextareaComponent } from '@epas/core';

@Component({
  selector: 'app-config-mail',
  imports: [ReactiveFormsModule, CommonModule, FormFieldComponent, TextareaComponent],
  templateUrl: './config-mail.component.html',
  styleUrl: './config-mail.component.scss',
})
export class ConfigMailComponent {
  @Input({ required: true }) formGroup!: FormGroup;
  @Input() isView!: boolean;
  @Input() isEdit!: boolean;
  @Input() isAdd!: boolean;

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }
}
