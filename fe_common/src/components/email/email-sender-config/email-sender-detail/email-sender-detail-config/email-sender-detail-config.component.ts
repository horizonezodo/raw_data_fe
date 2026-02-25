import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormFieldComponent } from '@epas/core';

@Component({
  selector: 'app-email-sender-detail-config',
  imports: [ReactiveFormsModule, CommonModule, FormFieldComponent],
  templateUrl: './email-sender-detail-config.component.html',
  styleUrl: './email-sender-detail-config.component.scss',
})
export class EmailSenderDetailConfigComponent {
  @Input() listBranch: { label: string; value: string; name: string }[] = [];
  @Input({ required: true }) formGroup!: FormGroup;
  @Input() isView!: boolean;
  @Input() isEdit!: boolean;
  @Input() isAdd!: boolean;

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }
}
