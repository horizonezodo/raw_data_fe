import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { ReplaySubject } from 'rxjs';
import { DataDialog, ToastService } from '@mfe/service-common';
import { SyncData, SyncDataService } from 'mfe-zalo/data-access';

@Component({
  selector: 'lib-sync-data-modal',
  templateUrl: './sync-data-modal.component.html',
  styleUrls: ['./sync-data-modal.component.scss'],
})
export class SyncDataModalComponent implements OnInit, OnDestroy {
  isLoading = false;
  data: SyncData;
  formGroup: FormGroup;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  listTenDvi: { name: string; value: string }[] = [];
  listZoaID: { name: string; value: string }[] = [];

  constructor(
    private fb: FormBuilder,
    private sb: SyncDataService,
    private toastService: ToastService,
    private dialogRef: MatDialogRef<SyncDataModalComponent>,
    @Inject(MAT_DIALOG_DATA) public SyncData: DataDialog<SyncData>
  ) {}

  ngOnInit() {
    this.initForm();
    this.getTenDvi();
  }

  syncData() {
    if (this.formGroup.invalid) {
      this.toastService.showError('Vui lòng nhập đầy đủ thông tin.');
      return;
    }

    this.isLoading = true;
    const { zoaId, templateFilter } = this.formGroup.value;
    const offset = 0;
    const limit = 100;
    const status = templateFilter === 'approvedOnly' ? 1 : 0;

    this.sb.syncData(zoaId, offset, limit, status).subscribe({
      next: (res) => {
        if (res.status === 201) {
          this.toastService.showSuccess('Đồng bộ dữ liệu thành công!');
          this.dialogRef.close(true);
        } else {
          this.toastService.showError('Đồng bộ thất bại: ' + res.message);
          this.dialogRef.close(true);
        }
      },
      error: (err) => {
        this.toastService.showError('Lỗi khi đồng bộ: ' + err.message);
        this.isLoading = false;
        this.dialogRef.close(true);
      },
      complete: () => {
        this.isLoading = false;
        this.dialogRef.close(true);
      },
    });
  }

  closeModal() {
    this.dialogRef.close();
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  initForm() {
    this.formGroup = this.fb.group({
      maDvi: ['', Validators.required],
      zoaId: ['', Validators.required],
      templateFilter: ['approvedOnly'],
    });
    if (this.SyncData.data) {
      this.formGroup.patchValue(this.SyncData.data);
      if (this.SyncData.data?.maDvi) {
        this.getZoaID(this.SyncData.data.maDvi);
      }
      const formattedData = {
        ...this.SyncData.data,
      };
      this.formGroup.patchValue(formattedData);
    }
  }

  onMaDviChange(event: any) {
    if (event.value) {
      this.getZoaID(event.value);
    }
  }

  getTenDvi() {
    this.sb.listTenDvi().subscribe({
      next: (res) => {
        if (res.status === 200 && res.data) {
          const data = Object.entries(res.data).map(([key, value]) => ({
            name: value as string,
            value: key,
          }));

          this.listTenDvi = [{ name: 'Tất cả', value: '' }, ...data];
        }
      },
      error: (err) => {
        this.toastService.showError('Lỗi lấy tên đơn vị', err);
      },
    });
  }

  getZoaID(maDvi: string) {
    {
      this.sb.listZoaID(maDvi).subscribe({
        next: (res) => {
          if (res.status === 200 && res.data) {
            this.listZoaID = Object.entries(res.data).map(([key, value]) => ({
              name: value as string,
              value: key,
            }));
          }
        },
        error: (err) => {
          this.toastService.showError('Lỗi lấy tên ZOA', err);
        },
      });
    }
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
