import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Action, DataDialog } from '@mfe/service-common';

@Component({
  selector: 'lib-report-details',
  templateUrl: './report-details.component.html',
  styleUrls: ['./report-details.component.scss'],
})
export class ReportDetailsComponent {
  isView = false;
  isEdit = false;
  selectedTab = 0;
  triggerSubmit = false;
  reportCode: '';
  isCM036001: boolean = false;

  constructor(
    private dialogRef: MatDialogRef<ReportDetailsComponent>,
    @Inject(MAT_DIALOG_DATA) public country: DataDialog<any>
  ) {
    const { action, data } = country;
    this.isEdit = action === Action.EDIT;
    this.isView = action === Action.VIEW;
    this.reportCode = data?.reportCode;
  }

  get title(): string {
    if (this.isView) return 'Xem báo cáo';
    if (this.isEdit) return 'Sửa báo cáo';
    return 'Thêm báo cáo';
  }

  changeTab(index: number) {
    this.selectedTab = index;
  }

  handleSubmit(): void {
    this.triggerSubmit = true;

    setTimeout(() => {
      this.triggerSubmit = false;
    }, 0);
  }

  handleReportTypeChange(event: { isCM036001: boolean }): void {
    this.isCM036001 = event.isCM036001;
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }
}
