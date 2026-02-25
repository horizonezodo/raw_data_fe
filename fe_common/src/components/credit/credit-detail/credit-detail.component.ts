import { NgClass } from '@angular/common';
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
import { Observable, ReplaySubject, map, switchMap, timer } from 'rxjs';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { BtnComponent, FormFieldComponent, ToastService, DataDialog, Action } from '@epas/core';
import { CreditService } from '@/services/credit.service';
import { CreditModel } from '@/interfaces/credit.interface';

@Component({
  selector: 'app-credit-detail',
  templateUrl: './credit-detail.component.html',
  styleUrls: ['./credit-detail.component.scss'],
  imports: [ReactiveFormsModule, NgClass, BtnComponent, FormFieldComponent],
  standalone: true,
})
export class CreditDetailComponent implements OnInit, OnDestroy {
  private readonly toastService = inject(ToastService);
  private readonly ctgInfCreditInstService = inject(CreditService);
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<CreditDetailComponent>);
  private readonly dialog = inject(MatDialog);
  public country = inject(MAT_DIALOG_DATA) as DataDialog<any>;

  formCreditInst!: FormGroup;
  data: CreditModel;
  isView: boolean;
  title = '';
  isEdit: boolean;
  private readonly destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);
  constructor() {
    const { action } = this.country;
    this.isView = action === Action.VIEW;
    this.isEdit = action === Action.EDIT;
    this.data = this.country.data;
  }

  initForm() {
    this.formCreditInst = this.fb.group({
      creditInstCode: ['', [Validators.required]],
      creditInstName: ['', [Validators.required]],
      creditInstShortName: [''],
      address: ['', [Validators.required]],
      phoneNumber: [''],
      website: [''],
      taxCode: [''],
      licenseNo: [''],
      licenseDate: [''],
      description: [''],
      isDelete: [1],
      email: [''],
    });
  }
  ngOnInit(): void {
    this.initForm();
    if (this.isView) {
      this.title = 'Xem thông tin tổ chức tín dụng';
      this.formCreditInst.disable();
    } else if (this.isEdit) {
      this.formCreditInst.get('creditInstCode')?.disable();
      this.title = 'Sửa thông tin tổ chức tín dụng';
    } else {
      this.title = 'Thêm mới thông tin tổ chức tín dụng';
    }

    this.formCreditInst.patchValue(this.data);
    const dateObj = this.data.licenseDate ? new Date(this.data.licenseDate) : null;
    const txnDate =
      dateObj && !Number.isNaN(dateObj.getTime())
        ? `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(
            2,
            '0',
          )}-${String(dateObj.getDate()).padStart(2, '0')}`
        : '';
    this.formCreditInst.get('licenseDate')?.setValue(txnDate);
  }

  onSubmit(): void {
    if (this.formCreditInst.invalid) {
      this.toastService.showWarning(
        'Vui lòng kiểm tra và nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo',
      );
      this.formCreditInst.markAllAsTouched();
      return;
    }

    if (this.isEdit) {
      const formUpdate = this.formCreditInst.getRawValue();
      this.updateReport(formUpdate);
    } else if (!this.isView) {
      const formCreate = this.formCreditInst.getRawValue();
      this.createReport(formCreate);
    }
  }

  private createReport(formData: any): void {
    this.ctgInfCreditInstService.create(formData).subscribe({
      next: () => {
        this.toastService.showSuccess('Thêm mới tổ chức tín dụng thành công!', 'Thành công');
        this.closeModal(true);
      },
      error: () => {
        this.toastService.showError('Thêm mới tổ chức tín dụng thất bại!', 'Lỗi');
      },
    });
  }

  private updateReport(formData: any): void {
    this.ctgInfCreditInstService.update(formData, this.data.creditInstCode).subscribe({
      next: () => {
        this.toastService.showSuccess(
          'Cập nhật thông tin tổ chức tín dụng thành công!',
          'Thành công',
        );
        this.closeModal(true);
      },
      error: () => {
        this.toastService.showError('Cập nhật thông tin tổ chức tín dụng thất bại!', 'Lỗi');
      },
    });
  }
  onPhoneInput(event: Event, name: string): void {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replaceAll(/\D/g, ''); // Loại bỏ tất cả ký tự không phải số
    this.formCreditInst.get(name)?.setValue(input.value, { emitEvent: false });
  }

  validateCodeExist(control: AbstractControl): Observable<ValidationErrors | null> {
    return timer(300).pipe(
      switchMap(() =>
        this.ctgInfCreditInstService.checkExist(control.value).pipe(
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

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  getControl(controlName: string): FormControl {
    return this.formCreditInst.get(controlName) as FormControl;
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}
