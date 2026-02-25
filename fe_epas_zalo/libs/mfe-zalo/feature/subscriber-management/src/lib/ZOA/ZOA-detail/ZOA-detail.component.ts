import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Action, DataDialog, ToastService } from '@mfe/service-common';
import { DviItem, ZOA, ZOAService } from 'mfe-zalo/data-access';
import { ReplaySubject, takeUntil } from 'rxjs';

@Component({
  selector: 'lib-zoa-detail',
  templateUrl: './ZOA-detail.component.html',
  styleUrls: ['./ZOA-detail.component.scss'],
})
export class ZOADetailComponent {
  listDvi: DviItem[];
  selectedTab = 0;
  selected: string = '';
  private destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  form = {
    maDvi: '',
    tenDvi: '',
  };

  constructor(
    private toastService: ToastService,
    private dialogRef: MatDialogRef<ZOADetailComponent>,
    private ZOAService: ZOAService,
    @Inject(MAT_DIALOG_DATA) public country: DataDialog<any>
  ) {
    if (country.data.listDvi) {
      this.listDvi = country.data.listDvi;
    }
  }

  onOrganizationChange(): void {
    const selectedOrg = this.listDvi.find((org) => org.maDvi === this.selected);
    if (selectedOrg) {
      this.form.maDvi = selectedOrg.maDvi;
      this.form.tenDvi = selectedOrg.tenDvi;
    }
  }

  onGetLink(): void {
    this.ZOAService.getLinkOA(this.form.maDvi)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          if (res.code === 0 && res.data) {
            window.open(res.data, '_blank');
          } else {
            this.toastService.showError('Lấy link OA thất bại');
          }
        },
        error: (err: any) => {
          const errorMessage =
            err?.message || 'Đã xảy ra lỗi không xác định khi lấy link OA';
          this.toastService.showError(errorMessage);
        },
      });
  }

  closeModal(): void {
    this.dialogRef.close();
  }
}
