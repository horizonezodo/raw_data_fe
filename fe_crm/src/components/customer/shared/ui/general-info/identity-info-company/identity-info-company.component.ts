import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

import { FormFieldComponent, TextareaComponent } from '@epas/core';

@Component({
  selector: 'app-identity-info-company',
  imports: [CommonModule, FormFieldComponent, ReactiveFormsModule, TextareaComponent],
  templateUrl: './identity-info-company.component.html',
})
export class IdentityInfoCompanyComponent {
  @Input() formGroup!: FormGroup;

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }
}
