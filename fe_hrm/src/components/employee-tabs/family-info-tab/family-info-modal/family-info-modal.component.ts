import { forkJoin } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';

import { Action, BtnComponent, FormFieldComponent, ToastService } from '@epas/core';

import { CommonItem, SelectOption } from '@/interfaces/common.interface';
import { FamilyInfo, FamilyInfoModalData } from '@/interfaces/employee-tabs.interface';

import { CommonService } from '@/services/common.service';

@Component({
  selector: 'app-family-info-modal',
  imports: [CommonModule, BtnComponent, ReactiveFormsModule, FormFieldComponent],
  templateUrl: './family-info-modal.component.html',
  styleUrls: ['./family-info-modal.component.scss'],
  standalone: true,
})
export class FamilyInfoModalComponent implements OnInit {
  private readonly commonTypeCodes = {
    gender: 'CM001',
    relation: 'CM015',
  } as const;
  private readonly fb = inject(FormBuilder);
  private readonly ts = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly commonService = inject(CommonService);
  private readonly data = inject<FamilyInfoModalData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<FamilyInfoModalComponent>);

  isView = this.data.action === Action.VIEW;
  isDependentRequired = false;
  genderOptions: SelectOption[] = [];
  relationOptions: SelectOption[] = [];

  formGroup = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.maxLength(256)]],
    dateOfBirth: ['', Validators.required],
    genderCode: ['', Validators.required],
    address: ['', [Validators.required, Validators.maxLength(512)]],
    relationCode: ['', Validators.required],
    identificationId: ['', [Validators.required, Validators.maxLength(128)]],
    mobileNumber: ['', [Validators.required, Validators.maxLength(128)]],
    email: ['', Validators.maxLength(256)],
    issueDate: ['', Validators.required],
    expiryDate: ['', Validators.required],
    issuePlace: ['', [Validators.required, Validators.maxLength(256)]],
    workPlace: ['', Validators.maxLength(128)],
    jobTitle: ['', Validators.maxLength(64)],
    workAddress: ['', Validators.maxLength(256)],
    isDie: [false],
    isDependent: [false],
    effectiveDate: [''],
    endDate: [''],
  });

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  get title() {
    if (this.data.action === Action.ADD) {
      return 'Thêm thông tin gia đình và người phụ thuộc';
    } else if (this.data.action === Action.EDIT) {
      return 'Sửa thông tin gia đình và người phụ thuộc';
    } else if (this.data.action === Action.VIEW) {
      return 'Xem thông tin gia đình và người phụ thuộc';
    } else {
      return 'Thông tin gia đình và người phụ thuộc';
    }
  }

  get isAdd(): boolean {
    return this.data.action === Action.ADD;
  }

  onNumberKeydown(event: KeyboardEvent): void {
    const isNumber = event.key >= '0' && event.key <= '9';
    const controlKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End'];

    if (!isNumber && !controlKeys.includes(event.key)) {
      event.preventDefault();
    }
  }

  ngOnInit(): void {
    if (this.data.data && this.data.action !== Action.ADD) {
      this.formGroup.patchValue(this.data.data);
    }

    this.loadDropdownData();
    if (this.isView) {
      this.formGroup.disable({ emitEvent: false });
      this.isDependentRequired = Boolean(this.getControl('isDependent').value);
      return;
    }

    const isDependentControl = this.getControl('isDependent');
    this.updateDependentDateValidators(Boolean(isDependentControl.value));
    isDependentControl.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      this.updateDependentDateValidators(Boolean(value));
    });
  }

  private loadDropdownData(): void {
    forkJoin({
      gender: this.commonService.getCommon(this.commonTypeCodes.gender),
      relation: this.commonService.getCommon(this.commonTypeCodes.relation),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.genderOptions = this.toOptions(this.readCommonItems(res.gender));
          this.relationOptions = this.toOptions(this.readCommonItems(res.relation));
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

  onDependentToggle(isDependent: boolean): void {
    this.updateDependentDateValidators(isDependent);
  }

  private updateDependentDateValidators(isDependent: boolean): void {
    const effectiveControl = this.getControl('effectiveDate');
    const endControl = this.getControl('endDate');
    const validators = isDependent ? [Validators.required] : [];
    const isDisabled = !isDependent;

    effectiveControl.setValidators(validators);
    if (isDisabled) {
      effectiveControl.setValue('', { emitEvent: false });
      endControl.setValue('', { emitEvent: false });
      effectiveControl.disable({ emitEvent: false });
      endControl.disable({ emitEvent: false });
    } else {
      effectiveControl.enable({ emitEvent: false });
      endControl.enable({ emitEvent: false });
    }

    effectiveControl.updateValueAndValidity({ emitEvent: false });
    endControl.updateValueAndValidity({ emitEvent: false });
    this.isDependentRequired = isDependent;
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
    const payload: FamilyInfo = {
      ...formValue,
      isDie: Boolean(formValue.isDie),
      isDependent: Boolean(formValue.isDependent),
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

