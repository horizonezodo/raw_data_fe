import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Action, DataDialog, ToastService } from '@mfe/service-common';
import { DviItem, ZaloAppService, ZOAService } from 'mfe-zalo/data-access';
import { ReplaySubject, takeUntil } from 'rxjs';

@Component({
  selector: 'lib-zalo-app-detail',
  templateUrl: './zalo-app-detail.component.html',
  styleUrls: ['./zalo-app-detail.component.scss'],
})
export class ZaloAppDetailComponent implements OnInit, OnDestroy {
  appId: string;
  isEdit: boolean;
  isView: boolean;
  formAppZalo: FormGroup;
  listDvi: DviItem[];
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private toastService: ToastService,
    private dialogRef: MatDialogRef<ZaloAppDetailComponent>,
    private zaloAppService: ZaloAppService,
    private fb: FormBuilder,
    @Inject(MAT_DIALOG_DATA) public country: DataDialog<any>
  ) {
    if (country.action == Action.EDIT) {
      this.isEdit = true;
    }
    if (country.action == Action.VIEW) {
      this.isView = true;
    }
    if (country.data) {
      this.appId = country.data.appId;
      this.listDvi = country.data.listDvi;
    }
  }

  ngOnInit() {
    this.initFormDetail();
    if (this.appId && (this.isView || this.isEdit)) {
      this.loadZaloAppDetails();
    }
  }

  initFormDetail() {
    this.formAppZalo = this.fb.group({
      appId: [
        { value: '', disabled: this.isEdit },
        [
          Validators.required,
          Validators.maxLength(32),
          Validators.pattern(/^[a-zA-Z0-9._-]+$/),
        ],
      ],
      maDvi: [''],
      appName: [''],
      appSecret: [''],
      webhookSecret: [''],
      webhookVerificationFile: [''],
      webhookVerificationContent: [''],
      pcfWhUrl: [''],
    });

    if (this.isView) {
      console.log(this.formAppZalo);
      this.formAppZalo.disable();
    }
  }

  loadZaloAppDetails() {
    this.zaloAppService.getDetail(this.appId).subscribe({
      next: (res) => {
        if (res.status === 200) {
          this.formAppZalo.patchValue(res.data);
        }
      },
      error: (err) => {
        console.log('err', err);
      },
    });
  }

  get title() {
    if (this.isEdit) {
      return 'Cập nhật Zalo app';
    }
    if (this.isView) {
      return 'Xem thông tin Zalo app';
    }
    return 'Khai báo Zalo app';
  }

  onSubmit() {
    if (!this.formAppZalo.valid) {
      this.toastService.showWarning('Vui lòng kiểm tra thông tin chính xác');
      return;
    }
    let dataForm = this.formAppZalo.value;
    if (this.isEdit) {
      if (!this.appId) return;
      dataForm = {
        ...dataForm,
        appId: this.appId,
      };
      // console.log('dataForm', dataForm);
      this.zaloAppService.update(this.appId, dataForm).subscribe({
        next: (res) => {
          this.toastService.showSuccess(
            'Cập nhật zalo app thành công!',
            'Thành công'
          );
          this.closeModal(true);
        },
        error: (err) => {
          this.toastService.showWarning(
            'Cập nhật zalo app thất bại!',
            'Thất bại'
          );
          console.log('Lỗi cập nhật', err);
          this.closeModal(false);
        },
      });
    } else {
      // console.log('dataForm', dataForm);
      this.zaloAppService.create(dataForm).subscribe({
        next: (res) => {
          this.toastService.showSuccess(
            'Thêm mới zalo app thành công!',
            'Thành công'
          );
          this.closeModal(true);
        },
        error: (err) => {
          this.toastService.showWarning(
            'Thêm mới zalo app thất bại!',
            'Thất bại'
          );
          console.log('Lỗi thêm mới', err);
          this.closeModal(false);
        },
      });
    }
  }

  closeModal(ok: boolean) {
    this.dialogRef.close(ok);
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
