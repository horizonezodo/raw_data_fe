import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import { Action, DataDialog, ToastService } from '@mfe/service-common';
import {
  CtgInfCreditInstModel,
  CtgInfCreditInstService,
} from 'category-data-access';
import { Observable, ReplaySubject, map, switchMap, timer } from 'rxjs';

@Component({
  selector: 'lib-ctg-inf-credit-inst-detail',
  templateUrl: './CtgInfCreditInstDetail.component.html',
  styleUrls: ['./CtgInfCreditInstDetail.component.scss'],
})
export class CtgInfCreditInstDetailComponent implements OnInit, OnDestroy {
  formCreditInst!: FormGroup;
  data: CtgInfCreditInstModel;
  isView: boolean;
  title: string;
  isEdit: boolean;
  private destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);
  constructor(
    private toastService: ToastService,
    private ctgInfCreditInstService: CtgInfCreditInstService,
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<CtgInfCreditInstDetailComponent>,
    private dialog: MatDialog,
    @Inject(MAT_DIALOG_DATA) public country: DataDialog<any>
  ) {
    const { action, data } = country;
    this.isView = action === Action.VIEW;
    this.isEdit = action === Action.EDIT;
    this.data = country.data;
  }

  initForm() {
    this.formCreditInst = this.fb.group({
      creditInstCode: [
        '',
        [Validators.required],
        this.validateCodeExist.bind(this),
      ],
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
      this.formCreditInst.get('creditInstCode')?.disable();
      this.formCreditInst.get('phoneNumber')?.disable();
    } else if (this.isEdit) {
      this.formCreditInst.get('creditInstCode')?.disable();
      this.title = 'Sửa thông tin tổ chức tín dụng';
    } else {
      this.title = 'Thêm mới thông tin tổ chức tín dụng';
    }

    this.formCreditInst.patchValue(this.data);
    const dateObj = this.data.licenseDate
      ? new Date(this.data.licenseDate)
      : null;
    const txnDate =
      dateObj && !isNaN(dateObj.getTime())
        ? `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(
            2,
            '0'
          )}-${String(dateObj.getDate()).padStart(2, '0')}`
        : '';
    this.formCreditInst.get('licenseDate')?.setValue(txnDate);
  }

  onSubmit(): void {
    if (this.formCreditInst.invalid) {
      this.toastService.showWarning(
        'Vui lòng kiểm tra và nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo'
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
        this.toastService.showSuccess('Thêm mới tổ chức tín dụng thành công!');
        this.closeModal(true);
      },
      error: (err) => {
        this.toastService.showError(err.error.message, 'Thất bại');
      },
    });
  }

  private updateReport(formData: any): void {
    this.ctgInfCreditInstService
      .update(formData, this.data.creditInstCode)
      .subscribe({
        next: () => {
          this.toastService.showSuccess(
            'Cập nhật thông tin tổ chức tín dụng thành công!',
            'Thành công'
          );
          this.closeModal(true);
        },
        error: (err) => {
          this.toastService.showError(err.error.message, 'Thất bại');
        },
      });
  }
  onPhoneInput(event: Event, name: string): void {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replace(/\D/g, ''); // Loại bỏ tất cả ký tự không phải số
    this.formCreditInst.get(name)?.setValue(input.value, { emitEvent: false });
  }

  validateCodeExist(
    control: AbstractControl
  ): Observable<ValidationErrors | null> {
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
          })
        )
      )
    );
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}
