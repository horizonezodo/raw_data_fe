import { PositionModel } from '@/interfaces/position.interface';
import { PositionService } from '@/services/position.service';
import { NgClass } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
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

@Component({
  selector: 'app-position-detail',
  templateUrl: './position-detail.component.html',
  styleUrls: ['./position-detail.component.scss'],
  imports: [ReactiveFormsModule, NgClass, BtnComponent, FormFieldComponent],
  standalone: true,
})
export class PositionDetailComponent implements OnInit, OnDestroy {
  private readonly toastService = inject(ToastService);
  private readonly hrmInfPositionService = inject(PositionService);
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<PositionDetailComponent>);
  public country = inject(MAT_DIALOG_DATA) as DataDialog<any>;

  formPosition!: FormGroup;
  data: PositionModel;
  isView: boolean;
  isEdit: boolean;
  title = '';
  private readonly destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  constructor() {
    const { action } = this.country;
    this.isView = action === Action.VIEW;
    this.isEdit = action === Action.EDIT;
    this.data = this.country.data;
  }

  initForm() {
    this.formPosition = this.fb.group({
      positionCode: ['', [Validators.required]],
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
      this.formPosition.disable();
      this.title = 'Xem thông tin chức vụ';
    } else {
      this.title = 'Thêm mới thông tin chức vụ';
    }
  }

  onSubmit(): void {
    if (this.formPosition.invalid) {
      this.toastService.showWarning(
        'Vui lòng kiểm tra và nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo',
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
      error: () => {
        this.toastService.showError('Thêm mới chức vụ thất bại!');
      },
    });
  }

  private updateReport(formData: any): void {
    this.hrmInfPositionService.update(formData, this.data.positionCode).subscribe({
      next: () => {
        this.toastService.showSuccess('Cập nhật thông tin chức vụ thành công!', 'Thành công');
        this.closeModal(true);
      },
      error: () => {
        this.toastService.showError('Cập nhật thông tin chức vụ thất bại!');
      },
    });
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  getControl(controlName: string): FormControl {
    return this.formPosition.get(controlName) as FormControl;
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}
