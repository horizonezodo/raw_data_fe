import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Action, DataDialog } from '@mfe/service-common';
import { TabConfig, TabItem } from 'tab-flex';

@Component({
  selector: 'lib-report-details',
  templateUrl: './report-details.component.html',
  styleUrls: ['./report-details.component.scss'],
})
export class ReportDetailsComponent implements OnInit {
  isView = false;
  isEdit = false;
  selectedTab = 0;
  triggerSubmit = false;
  reportCode = '';
  isCM036001 = false;

  tabs: TabItem[] = [
    { id: 0, label: 'Thông tin chung' },
    { id: 1, label: 'Tham số đầu vào' },
    { id: 2, label: 'Điều kiện ràng buộc tham số' },
  ];

  tabConfig: TabConfig = {
    // backgroundColor: '#f1f1f2',
    // textColor: '#333333',
    // activeBackgroundColor: '#ffffff',
    // activeTextColor: '#000000',
    // disabledBackgroundColor: '#f5f5f5',
    // disabledTextColor: '#999999',
  };

  constructor(
    private dialogRef: MatDialogRef<ReportDetailsComponent>,
    @Inject(MAT_DIALOG_DATA) public country: DataDialog<any>
  ) {
    const { action, data } = country;
    this.isEdit = action === Action.EDIT;
    this.isView = action === Action.VIEW;
    this.reportCode = data?.reportCode;
  }

  ngOnInit() {
    this.updateTabsState();
  }

  get title(): string {
    if (this.isView) return 'Xem chi tiết báo cáo';
    if (this.isEdit) return 'Chỉnh sửa báo cáo';
    return 'Thêm mới báo cáo';
  }

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

  handleReportTypeChange(event: { isCM036001: boolean }): void {
    this.isCM036001 = event.isCM036001;
    this.updateTabsState();
  }

  private updateTabsState() {
    this.tabs = this.tabs.map((tab) => ({
      ...tab,
      disabled: tab.id !== 0 && this.isCM036001,
    }));
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }
}
