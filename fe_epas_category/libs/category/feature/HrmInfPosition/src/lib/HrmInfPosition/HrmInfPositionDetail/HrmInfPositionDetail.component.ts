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
  HrmInfPositionModel,
  HrmInfPositionService,
} from 'category-data-access';
import { Observable, ReplaySubject, map, switchMap, timer } from 'rxjs';

@Component({
  selector: 'lib-hrm-inf-position-detail',
  templateUrl: './HrmInfPositionDetail.component.html',
  styleUrls: ['./HrmInfPositionDetail.component.scss'],
})
export class HrmInfPositionDetailComponent implements OnInit, OnDestroy {
  formPosition!: FormGroup;
  data: HrmInfPositionModel;
  isView: boolean;
  isEdit: boolean;
  title: string;
  private destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);
  constructor(
    private toastService: ToastService,
    private hrmInfPositionService: HrmInfPositionService,
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<HrmInfPositionDetailComponent>,
    private dialog: MatDialog,
    @Inject(MAT_DIALOG_DATA) public country: DataDialog<any>
  ) {
    const { action, data } = country;
    this.isView = action === Action.VIEW;
    this.isEdit = action === Action.EDIT;
    this.data = country.data;
  }

  initForm() {
    this.formPosition = this.fb.group({
      positionCode: [
        '',
        [Validators.required],
        this.validateCodeExist.bind(this),
      ],
      positionName: ['', [Validators.required]],
      description: [''],
      isDelete: [1],
    });
  }
  ngOnInit(): void {
    this.initForm();
    this.formPosition.patchValue(this.data);
    if (this.isEdit) {
      this.title = 'Sửa thông tin chức vụ';
      this.formPosition.get('positionCode')?.disable();
    } else if (this.isView) {
      this.formPosition.get('positionCode')?.disable();
      this.title = 'Xem thông tin chức vụ';
    } else {
      this.title = 'Thêm mới thông tin chức vụ';
    }
  }

  onSubmit(): void {
    if (this.formPosition.invalid) {
      this.toastService.showWarning(
        'Vui lòng kiểm tra và nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo'
      );
      this.formPosition.markAllAsTouched();
      return;
    }

    if (this.isEdit) {
      const formUpdate = this.formPosition.getRawValue();
      this.updateReport(formUpdate);
    } else if (!this.isView) {
      const formCreate = this.formPosition.getRawValue();
      this.createReport(formCreate);
    }
  }

  private createReport(formData: any): void {
    this.hrmInfPositionService.create(formData).subscribe({
      next: () => {
        this.toastService.showSuccess('Thêm mới chức vụ thành công!');
        this.closeModal(true);
      },
      error: (err) => {
        this.toastService.showError(err.error.message, 'Thất bại');
      },
    });
  }

  private updateReport(formData: any): void {
    this.hrmInfPositionService
      .update(formData, this.data.positionCode)
      .subscribe({
        next: () => {
          this.toastService.showSuccess(
            'Cập nhật thông tin chức vụ thành công!',
            'Thành công'
          );
          this.closeModal(true);
        },
        error: (err) => {
          this.toastService.showError(err.error.message, 'Thất bại');
        },
      });
  }

  validateCodeExist(
    control: AbstractControl
  ): Observable<ValidationErrors | null> {
    return timer(300).pipe(
      switchMap(() =>
        this.hrmInfPositionService.checkExist(control.value).pipe(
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
