import { NgClass } from '@angular/common';
import { Component, DestroyRef, inject, OnDestroy, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Action, BtnComponent, DataDialog, FormFieldComponent, ToastService } from '@epas/core';

import { ReplaySubject } from 'rxjs';
import { HolidayService } from '@/services/holiday.service';
import { Holiday } from '@/interfaces/holiday.interface';
import { OrganizationService } from '@/services/organization.service';
import { Organization } from '@/interfaces/organization.interface';
import { CommonService } from '@/services/common.service';
import { Common } from '@/interfaces/common.interface';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-holiday-detail',
  templateUrl: './holiday-detail.component.html',
  imports: [ReactiveFormsModule, NgClass, BtnComponent, FormFieldComponent],
  standalone: true,
})
export class HolidayDetailComponent implements OnInit, OnDestroy {
  private readonly toastService = inject(ToastService);
  private readonly holidayService = inject(HolidayService);
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<HolidayDetailComponent>);
  public country = inject(MAT_DIALOG_DATA) as DataDialog<any>;
  private readonly organizationService = inject(OrganizationService);
  private readonly commonService = inject(CommonService);
  private readonly destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);
  private readonly destroyRef = inject(DestroyRef);
  lstCommon: Common[] = [];
  dataIsRepeatAnnual: any[] = [
    { label: 'Có lặp', value: '1' },
    { label: 'Không lặp', value: '0' },
  ];

  formHoliday!: FormGroup;
  data: Holiday;
  isView: boolean;
  isEdit: boolean;
  title = '';
  lstOrganization: Organization[] = [];
  isLoading = true;

  constructor() {
    const { action } = this.country;
    this.isView = action === Action.VIEW;
    this.isEdit = action === Action.EDIT;
    this.data = this.country.data;
  }

  initForm() {
    this.formHoliday = this.fb.group({
      id: [''],
      orgCode: ['', [Validators.required]],
      holidayDate: ['', [Validators.required]],
      holidayType: ['', Validators.required],
      isRepeatAnnual: [''],
      description: [''],
    });
  }

  ngOnInit(): void {
    this.getAllOrganization();
    this.getAllHolidayType('CM086');
    this.initForm();
    if (this.isEdit) {
      this.title = 'Sửa thông tin ngày nghỉ lễ';
      this.formHoliday.get('orgCode')?.disable();
      this.formHoliday.get('holidayDate')?.disable();
    } else {
      this.formHoliday.disable();
      this.title = 'Xem thông tin ngày nghỉ lễ';
    }
    this.getDetail(this.data.id);
  }

  onSubmit(): void {
    if (this.formHoliday.invalid) {
      this.toastService.showWarning('Vui lòng kiểm tra và nhập đầy đủ thông tin bắt buộc!');
      this.formHoliday.markAllAsTouched();
      return;
    }

    if (this.isEdit) {
      const formUpdate = this.formHoliday.getRawValue();
      this.updateReport(formUpdate);
    }
  }

  private updateReport(formData: any): void {
    this.holidayService.update(formData, this.data.id).subscribe({
      next: () => {
        this.toastService.showSuccess('Cập nhật thông tin ngày nghỉ lễ thành công!', 'Thành công');
        this.closeModal(true);
      },
      error: () => {
        this.toastService.showError('Cập nhật thông tin ngày nghỉ lễ thất bại!');
      },
    });
  }

  private getDetail(id: string): void {
    this.holidayService
      .detail(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.formHoliday.patchValue(res?.data);
        },
      });
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  getControl(controlName: string): FormControl {
    return this.formHoliday.get(controlName) as FormControl;
  }

  getAllOrganization() {
    this.organizationService.getAllOrganization().subscribe({
      next: (res: any) => {
        this.lstOrganization = [{ orgCode: '%', orgName: 'Tất cả' }, ...res];
      },
      error: () => {
        this.toastService.showError('Lấy danh sách tổ chức thất bại!');
      },
    });
  }

  getAllHolidayType(commonCode: string) {
    this.commonService.getAllByTypeCode(commonCode).subscribe({
      next: (res: any) => {
        this.lstCommon = res;
      },
      error: () => {
        this.toastService.showError('Thất bại');
      },
    });
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}
