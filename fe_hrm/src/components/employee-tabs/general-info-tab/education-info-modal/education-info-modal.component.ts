import { forkJoin } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';

import { Action, BtnComponent, FormFieldComponent, ToastService } from '@epas/core';

import {
  EducationInfo,
  EducationInfoModalData,
} from '@/interfaces/employee-tabs.interface';
import { CommonItem, SelectOption } from '@/interfaces/common.interface';

import { CommonService } from '@/services/common.service';

@Component({
  selector: 'app-education-info-modal',
  imports: [CommonModule, BtnComponent, ReactiveFormsModule, FormFieldComponent],
  templateUrl: './education-info-modal.component.html',
  styleUrls: ['./education-info-modal.component.scss'],
  standalone: true,
})
export class EducationInfoModalComponent implements OnInit {
  private readonly commonTypeCodes = {
    eduLevel: 'CM003',
    eduType: 'CM151',
    classification: 'CM152',
  } as const;
  private readonly fb = inject(FormBuilder);
  private readonly ts = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly commonService = inject(CommonService);
  private readonly data = inject<EducationInfoModalData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<EducationInfoModalComponent>);

  isView = this.data.action === Action.VIEW;
  isGraduatedRequired = false;
  eduLevelOptions: SelectOption[] = [];
  eduTypeOptions: SelectOption[] = [];
  classificationOptions: SelectOption[] = [];

  formGroup = this.fb.nonNullable.group({
    eduLevelCode: ['', Validators.required],
    eduTypeCode: ['', Validators.required],
    fromYear: ['', [Validators.required, Validators.maxLength(4)]],
    toYear: ['', [Validators.required, Validators.maxLength(4)]],
    schoolName: ['', [Validators.required, Validators.maxLength(256)]],
    facultyName: ['', [Validators.required, Validators.maxLength(256)]],
    majorName: ['', [Validators.required, Validators.maxLength(256)]],
    isGraduated: [false],
    majorDesc: ['', Validators.maxLength(256)],
    graduationYear: ['', Validators.maxLength(4)],
    certIssueDate: [''],
    classificationCode: [''],
  });

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  get title() {
    if (this.data.action === Action.ADD) {
      return 'Thêm thông tin học vấn';
    } else if (this.data.action === Action.EDIT) {
      return 'Sửa thông tin học vấn';
    } else if (this.data.action === Action.VIEW) {
      return 'Xem thông tin học vấn';
    } else {
      return 'Thông tin học vấn';
    }
  }

  ngOnInit(): void {
    if (this.data.data && this.data.action !== Action.ADD) {
      this.formGroup.patchValue(this.data.data);
    }

    this.loadDropdownData();
    if (this.isView) {
      this.formGroup.disable({ emitEvent: false });
      this.isGraduatedRequired = Boolean(this.getControl('isGraduated').value);
      return;
    }

    const isGraduatedControl = this.getControl('isGraduated');
    this.updateGraduationControls(Boolean(isGraduatedControl.value));
    isGraduatedControl.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      this.updateGraduationControls(Boolean(value));
    });
  }

  private loadDropdownData(): void {
    forkJoin({
      eduLevel: this.commonService.getCommon(this.commonTypeCodes.eduLevel),
      eduType: this.commonService.getCommon(this.commonTypeCodes.eduType),
      classification: this.commonService.getCommon(this.commonTypeCodes.classification),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.eduLevelOptions = this.toOptions(this.readCommonItems(res.eduLevel));
          this.eduTypeOptions = this.toOptions(this.readCommonItems(res.eduType));
          this.classificationOptions = this.toOptions(this.readCommonItems(res.classification));
        },
        error: () => {
          this.ts.showError('Lấy dữ liệu dropdown thất bại');
        },
      });
  }

  private readCommonItems(response: { data?: CommonItem[] } | null | undefined): CommonItem[] {
    return response?.data ?? [];
  }

  private toOptions(items: CommonItem[]): SelectOption[] {
    return items.map((item) => {
      return {
        value: item.commonCode,
        label: item.commonName,
      };
    });
  }

  onGraduatedToggle(isGraduated: boolean): void {
    this.updateGraduationControls(isGraduated);
  }

  private updateGraduationControls(isGraduated: boolean): void {
    const graduationYearControl = this.getControl('graduationYear');
    const certIssueDateControl = this.getControl('certIssueDate');
    const classificationControl = this.getControl('classificationCode');
    const validators = isGraduated ? [Validators.required] : [];
    const isDisabled = !isGraduated;

    graduationYearControl.setValidators(validators);
    certIssueDateControl.setValidators(validators);
    classificationControl.setValidators(validators);
    if (isDisabled) {
      graduationYearControl.setValue('', { emitEvent: false });
      certIssueDateControl.setValue('', { emitEvent: false });
      classificationControl.setValue('', { emitEvent: false });
      graduationYearControl.disable({ emitEvent: false });
      certIssueDateControl.disable({ emitEvent: false });
      classificationControl.disable({ emitEvent: false });
    } else {
      graduationYearControl.enable({ emitEvent: false });
      certIssueDateControl.enable({ emitEvent: false });
      classificationControl.enable({ emitEvent: false });
    }

    graduationYearControl.updateValueAndValidity({ emitEvent: false });
    certIssueDateControl.updateValueAndValidity({ emitEvent: false });
    classificationControl.updateValueAndValidity({ emitEvent: false });
    this.isGraduatedRequired = isGraduated;
  }

  save(): void {
    if (this.isView) {
      this.cancel();
      return;
    }

    if (this.formGroup.invalid) {
      this.ts.showWarning('Vui lòng nhập đầy đủ thông tin');
      this.formGroup.markAllAsTouched();
      return;
    }

    const formValue = this.formGroup.getRawValue();
    const payload: EducationInfo = {
      ...formValue,
      isGraduated: Boolean(formValue.isGraduated),
    };

    this.dialogRef.close({
      action: this.data.action,
      data: payload,
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }
}

