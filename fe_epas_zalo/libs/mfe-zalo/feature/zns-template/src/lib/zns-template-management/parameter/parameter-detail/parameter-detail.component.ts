import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { ReplaySubject, takeUntil } from 'rxjs';

import {
  SelectBoxResponse,
  Parameter,
  ParameterService,
} from 'mfe-zalo/data-access';
import { Action, DataDialog, ToastService } from '@mfe/service-common';

@Component({
  selector: 'lib-parameter-detail',
  templateUrl: './parameter-detail.component.html',
  styleUrls: ['./parameter-detail.component.scss'],
})
export class ParameterDetailComponent implements OnInit, OnDestroy {
  data: Parameter;
  isView: boolean;
  isEdit: boolean;
  formGroup: FormGroup;
  disable = false;
  isLoading = false;

  listLoaiGiaTri: SelectBoxResponse[] = [];
  listMdichSdung: SelectBoxResponse[] = [];

  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private fb: FormBuilder,
    private sb: ParameterService,
    private toastService: ToastService,
    private dialogRef: MatDialogRef<ParameterDetailComponent>,
    @Inject(MAT_DIALOG_DATA) public parameter: DataDialog<Parameter>
  ) {
    if (parameter.action == Action.EDIT) {
      this.isEdit = true;
    }
  }

  ngOnInit() {
    this.initLoaiGiaTri();
    this.getMdichSdung();
    this.initForm();
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  initForm() {
    this.formGroup = this.fb.group({
      maCtaoGtriTso: [
        { value: '', disabled: this.isEdit },
        [
          Validators.required,
          Validators.pattern(/^[A-Za-z0-9._-]+$/),
          Validators.pattern(/^\S.*$/),
          Validators.pattern(/^[^.].*$/),
        ],
      ],
      tenCtaoGtriTso: ['', [Validators.required, Validators.pattern(/^\S.*$/)]],
      cthucCtaoGtriTso: [
        '',
        [Validators.required, Validators.pattern(/^\S.*$/)],
      ],
      loaiGiaTri: ['SQL'],
      mdichSdung: [''],
    });

    if (this.parameter.data) {
      this.formGroup.patchValue(this.parameter.data);
    }
  }

  initLoaiGiaTri() {
    this.listLoaiGiaTri = [
      { label: 'SQL', value: 'SQL' },
      { label: 'HANGSO', value: 'HANGSO' },
    ];
  }

  getMdichSdung() {
    this.sb
      .getListMdichSdung()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (response) => {
          if (response.status && response.data) {
            this.listMdichSdung = response.data;
            if (!this.parameter.data && this.listMdichSdung.length > 0) {
              this.formGroup.patchValue({
                mdichSdung: this.listMdichSdung[0].value,
              });
            }
          }
        },
        error: () => {
          this.toastService.showError(
            'Lỗi khi tải danh sách mục đích sử dụng',
            'Error'
          );
        },
      });
  }

  saveData() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      this.toastService.showError('Vui lòng kiểm tra lại thông tin!', 'Error');
      return;
    }

    this.isLoading = true;

    let formValue = this.formGroup.getRawValue();
    this.parameter.data?.maCtaoGtriTso
      ? this.onUpdate(formValue)
      : this.onAdd(formValue);
  }

  onAdd(parameter: Parameter) {
    this.sb
      .create(parameter)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.isLoading = false;
          this.dialogRef.close(true);
          this.toastService.showSuccess('Thêm thành công', 'Success');
        },
        error: () => {
          this.isLoading = false;
          this.toastService.showError('Thêm thất bại', 'Error');
        },
      });
  }

  onUpdate(parameter: Parameter) {
    const maCauTao = this.parameter.data?.maCtaoGtriTso;
    if (maCauTao) {
      this.sb
        .update(maCauTao, parameter)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: () => {
            this.isLoading = false;
            this.dialogRef.close(true);
            this.toastService.showSuccess('Cập nhật thành công', 'Success');
          },
          error: () => {
            this.isLoading = false;
            this.toastService.showError('Cập nhật thất bại', 'Error');
          },
        });
    }
  }

  closeModal() {
    this.dialogRef.close();
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
