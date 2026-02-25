import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormFieldComponent } from '@epas/core';

@Component({
  selector: 'app-address-mail',
  imports: [ReactiveFormsModule, CommonModule, FormFieldComponent],
  templateUrl: './address-mail.component.html',
  styleUrl: './address-mail.component.scss',
})
export class AddressMailComponent {
  @Input({ required: true }) formGroup!: FormGroup;
  @Input() isView!: boolean;
  @Input() isEdit!: boolean;
  @Input() isAdd!: boolean;

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }
}
