import { Component, OnInit, Input, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';

import { FormFieldComponent, TextareaComponent } from '@epas/core';
import { CtgComCommonDto } from '@/interfaces/crm-common.interface';

@Component({
  selector: 'app-extended-info',
  imports: [CommonModule, FormFieldComponent, ReactiveFormsModule, TextareaComponent],
  templateUrl: './extended-info.component.html',
  styleUrl: './extended-info.component.scss',
})
export class ExtendedInfoComponent implements OnInit, OnDestroy {
  @Input() formGroup!: FormGroup;
  @Input() segmentTypeList: CtgComCommonDto[] = [];
  @Input() segmentCodeList: CtgComCommonDto[] = [];
  @Input() segmentRankCodeList: CtgComCommonDto[] = [];

  private workTimeValueSubscription?: Subscription;

  ngOnInit(): void {
    this.setupWorkTimeValidation();
  }

  ngOnDestroy(): void {
    if (this.workTimeValueSubscription) {
      this.workTimeValueSubscription.unsubscribe();
    }
  }

  private setupWorkTimeValidation(): void {
    const workTimeValueControl = this.getControl('workTimeValue');
    const workTimeUnitControl = this.getControl('workTimeUnit');

    if (!workTimeValueControl || !workTimeUnitControl) {
      return;
    }

    // Thêm min validator cho workTimeValue (tối thiểu là 1)
    const existingValidators = workTimeValueControl.validator
      ? [workTimeValueControl.validator, Validators.min(1)]
      : [Validators.min(1)];
    workTimeValueControl.setValidators(existingValidators);
    workTimeValueControl.updateValueAndValidity({ emitEvent: false });

    // Kiểm tra giá trị ban đầu
    this.updateWorkTimeUnitValidation(workTimeValueControl.value, workTimeUnitControl);

    // Subscribe vào thay đổi của workTimeValue
    this.workTimeValueSubscription = workTimeValueControl.valueChanges.subscribe((value) => {
      this.updateWorkTimeUnitValidation(value, workTimeUnitControl);
    });
  }

  private updateWorkTimeUnitValidation(
    workTimeValue: number | null | undefined,
    workTimeUnitControl: FormControl,
  ): void {
    // Chỉ yêu cầu workTimeUnit khi workTimeValue >= 1
    const hasValidValue =
      workTimeValue !== null && workTimeValue !== undefined && workTimeValue >= 1;

    if (hasValidValue) {
      // Nếu workTimeValue >= 1, workTimeUnit bắt buộc
      workTimeUnitControl.setValidators([Validators.required]);
    } else {
      // Nếu workTimeValue < 1 hoặc rỗng, bỏ required
      workTimeUnitControl.clearValidators();
    }

    workTimeUnitControl.updateValueAndValidity({ emitEvent: false });
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }
}
