import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import {
  map,
  Observable,
  ReplaySubject,
  switchMap,
  takeUntil,
  timer,
} from 'rxjs';
import { CtgCfgLoanPurpose, CtgCfgLoanPurposeResponse } from '@/interfaces/ctg-cfg-loan-purpose.interface';
import { ComInfOrganizationModel } from '@/interfaces/com-inf-organization.interface';
import { Common } from '@/interfaces/common.interface';
import { Action, BtnComponent, FormFieldComponent, ResponseData, ToastService } from '@epas/core';
import { CtgCfgLoanPurposeService } from '@/services/ctg-cfg-loan-purpose.service';
import { OrganizationService } from '@/services/organization.service';
import { CommonService } from '@/services/common.service';
import { NgClass } from '@angular/common';

@Component({
  selector: 'lib-loan-purpose-detail',
  templateUrl: './loan-purpose-detail.component.html',
  imports: [ReactiveFormsModule, NgClass, BtnComponent, FormFieldComponent],
})
export class LoanPurposeDetailComponent implements OnDestroy, OnInit {
  formGroup!: FormGroup;
  data: CtgCfgLoanPurposeResponse;
  isView: boolean;
  isEdit: boolean;
  title!: string;
  organizations: ComInfOrganizationModel[] = [];
  riskLevel: Common[] = [];
  loanPurpose!: CtgCfgLoanPurpose;
  private readonly destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  private readonly fb = inject(FormBuilder);
  private readonly loanPurposeService = inject(CtgCfgLoanPurposeService);
  private readonly organizationService = inject(OrganizationService);
  private readonly commonService = inject(CommonService);
  private readonly toastService = inject(ToastService);
  private readonly dialogRef = inject(MatDialogRef<CtgCfgLoanPurpose>);
  public readonly loanPurposeResponse = inject(MAT_DIALOG_DATA);

  constructor() {
    const { action, data } = this.loanPurposeResponse;
    this.isView = action === Action.VIEW;
    this.isEdit = action === Action.EDIT;
    this.data = data;
  }

  initForm() {
    this.formGroup = this.fb.group(
      {
        purposeCode: [
          '',
          [Validators.required, Validators.maxLength(32)],
          this.validateCodeExist.bind(this),
        ],
        purposeName: ['', [Validators.required, Validators.maxLength(256)]],
        orgCode: ['', Validators.required],
        loanLimitMin: [],
        loanLimitMax: [],
        riskLevel: [''],
        isActive: [true, [Validators.required]],
        description: ['', Validators.maxLength(512)],
      },
      {
        validators: this.validateLoanLimit,
      },
    );
  }
  ngOnInit(): void {
    this.initForm();
    if (this.data) {
      this.getDetail(this.data.id);
    }
    this.getOrganizations();
    if (this.isEdit) {
      this.title = 'Sửa thông tin mục đích vay vốn';
      this.formGroup.get('collateralTypeCode')?.disable();
      this.formGroup.get('purposeCode')?.disable();
    } else if (this.isView) {
      this.title = 'Xem thông tin mục đích vay vốn';
      this.formGroup.get('purposeCode')?.disable();
    } else {
      this.title = 'Thêm mới thông tin mục đích vay vốn';
    }
    this.getRiskLevel();
  }

  onSubmit(): void {
    if (this.formGroup.invalid) {
      this.toastService.showWarning(
        'Vui lòng kiểm tra và nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo'
      );
      this.formGroup.markAllAsTouched();
      return;
    }

    const rawValue = this.formGroup.getRawValue();

    const formValue = {
      ...rawValue,
      loanLimitMin: this.round2(rawValue.loanLimitMin),
      loanLimitMax: this.round2(rawValue.loanLimitMax)
    };

    if (this.isEdit) {
      this.update(formValue);
    } else if (!this.isView) {
      this.create(formValue);
    }
  }
  private round2(value: number | string | null | undefined): number | null {
    if (value == null || value === '') return null;

    const num = Number(value);
    return Number.isNaN(num)
      ? null
      : Number.parseFloat(num.toFixed(2));
  }


  private create(formData: any): void {
    this.loanPurposeService
      .create(formData)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.toastService.showSuccess('Thêm mới mục đích vay vốn thành công!');
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showError('Thêm mới mục đích vay vốn thất bại!');
        },
      });
  }

  private update(formData: any): void {
    this.loanPurposeService
      .update(this.data.id, formData)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.toastService.showSuccess('Cập nhật mục đích vay vốn thành công!', 'Thành công');
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showError('Cập nhật mục đích vay vốn thất bại!', 'Thất bại');
        },
      });
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
  getOrganizations(): void {
    this.organizationService
      .getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (response: ResponseData<ComInfOrganizationModel[]>) => {
          this.organizations = response.data;
        },
        error: () => {
          this.toastService.showError('Lấy danh sách chi nhánh thất bại!');
        },
      });
  }
  getDetail(id: number): void {
    this.loanPurposeService
      .findOne(id)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (response: ResponseData<CtgCfgLoanPurpose>) => {
          this.loanPurpose = response.data;
          this.formGroup.patchValue(this.loanPurpose);
        },
        error: () => {
          this.toastService.showError('Lấy thông tin chi tiết!');
        },
      });
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  getRiskLevel(): void {
    const typeCode = 'CM052';
    this.commonService
      .getAllByTypeCode(typeCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (response: Common[]) => {
          this.riskLevel = response;
        },
        error: () => {
          this.toastService.showError('Lấy thông tin mức độ rủi ro thất bại!');
        },
      });
  }

  validateLoanLimit(control: AbstractControl): ValidationErrors | null {
    const loanLimitMin = control.get('loanLimitMin')?.value;
    const loanLimitMax = control.get('loanLimitMax')?.value;

    if (loanLimitMin && loanLimitMax && loanLimitMin > loanLimitMax) {
      return { loanLimitInvalid: true };
    }

    return null;
  }

  validateCodeExist(control: AbstractControl): Observable<ValidationErrors | null> {
    return timer(500).pipe(
      switchMap(() =>
        this.loanPurposeService.checkExist(control.value).pipe(
          map((isValid) => {
            if (isValid) {
              return {
                isExist: true,
              };
            }
            return null;
          }),
        ),
      ),
    );
  }
}
