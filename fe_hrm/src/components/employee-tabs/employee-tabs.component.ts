import { filter, map, startWith } from 'rxjs';

import { Location } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Component, DestroyRef, inject, ViewChild } from '@angular/core';
import { BtnComponent, TabFlexComponent, TitleFlexComponent, ToastService } from '@epas/core';

import { EmployeeMode } from '@/interfaces/employee-tabs.interface';

import { EmployeeFacade } from '@/services/employee.facade';

import { EmployeeActivityLogTabComponent } from './activity-log-tab/employee-activity-log-tab.component';
import { EmployeeAttachmentsTabComponent } from './attachments-tab/employee-attachments-tab.component';
import { EmployeeAuthorizationInfoTabComponent } from './authorization-info-tab/employee-authorization-info-tab.component';
import { EmployeeFamilyInfoTabComponent } from './family-info-tab/employee-family-info-tab.component';
import { EmployeeGeneralInfoTabComponent } from './general-info-tab/employee-general-info-tab.component';
import { EmployeeTransactionHistoryTabComponent } from './transaction-history-tab/employee-transaction-history-tab.component';

@Component({
  selector: 'app-employee-tabs',
  imports: [
    BtnComponent,
    TabFlexComponent,
    TitleFlexComponent,
    EmployeeActivityLogTabComponent,
    EmployeeAttachmentsTabComponent,
    EmployeeFamilyInfoTabComponent,
    EmployeeGeneralInfoTabComponent,
    EmployeeAuthorizationInfoTabComponent,
    EmployeeTransactionHistoryTabComponent,
  ],
  templateUrl: './employee-tabs.component.html',
  styleUrl: './employee-tabs.component.scss',
  standalone: true,
})
export class EmployeeTabsComponent {
  private readonly router = inject(Router);
  private readonly ts = inject(ToastService);
  private readonly location = inject(Location);
  private readonly destroyRef = inject(DestroyRef);
  private readonly employeeFacade = inject(EmployeeFacade);

  @ViewChild(EmployeeGeneralInfoTabComponent)
  private readonly generalInfoTab?: EmployeeGeneralInfoTabComponent;

  title = 'Hồ sơ nhân sự';
  subTitle = 'Khởi tạo đăng ký hồ sơ nhân sự';
  viewMode: EmployeeMode = 'view';

  selectedTab = 0;
  tabs = [
    { id: 0, label: 'Thông tin chung' },
    { id: 1, label: 'Thông tin gia đình' },
    { id: 2, label: 'Thông tin ủy quyền' },
    { id: 3, label: 'Hồ sơ đính kèm' },
  ];

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        map(() => this.router.url),
        startWith(this.router.url),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((url) => {
        this.setSubtitleByUrl(url);
      });
  }

  handleTabChange(tabId: number): void {
    this.selectedTab = tabId;
  }

  private setSubtitleByUrl(url: string): void {
    const path = url.split('?')[0];
    const segments = path.split('/').filter(Boolean);
    const lastSegment = segments[segments.length - 1] ?? '';
    const subTitle = this.getSubtitleByPath(lastSegment);
    const viewMode = this.getViewModeByPath(lastSegment);

    if (subTitle) {
      this.subTitle = subTitle;
    }

    this.viewMode = viewMode;
    this.tabs = this.getTabsByMode(viewMode);
    this.resetSelectedTabIfInvalid();
  }

  private getSubtitleByPath(lastSegment: string): string | null {
    if (lastSegment === 'view' || lastSegment === 'create' || lastSegment === 'edit') {
      return 'Khởi tạo đăng ký hồ sơ nhân sự';
    }

    if (lastSegment === 'register') {
      return 'Đăng ký hồ sơ nhân sự';
    }

    if (lastSegment === 'approve-register') {
      return 'Phê duyệt đăng ký hồ sơ nhân sự';
    }

    return null;
  }

  private getViewModeByPath(lastSegment: string): EmployeeMode {
    if (lastSegment === 'create') {
      return 'create';
    }

    if (lastSegment === 'edit') {
      return 'edit';
    }

    if (lastSegment === 'register') {
      return 'register';
    }

    if (lastSegment === 'approve-register') {
      return 'approve-register';
    }

    return 'view';
  }

  private getTabsByMode(viewMode: EmployeeMode): Array<{ id: number; label: string }> {
    const baseTabs = [
      { id: 0, label: 'Thông tin chung' },
      { id: 1, label: 'Thông tin gia đình' },
      { id: 2, label: 'Thông tin ủy quyền' },
      { id: 3, label: 'Hồ sơ đính kèm' },
    ];

    if (viewMode === 'register' || viewMode === 'approve-register') {
      return [...baseTabs, { id: 5, label: 'Lưu vết tác vụ' }];
    }

    if (viewMode === 'view') {
      return [...baseTabs, { id: 4, label: 'Lịch sử giao dịch' }];
    }

    return baseTabs;
  }

  private resetSelectedTabIfInvalid(): void {
    const isInvalid = this.tabs.every((tab) => tab.id !== this.selectedTab);

    if (isInvalid) {
      this.selectedTab = 0;
    }
  }

  onSave(): void {
    if (!this.isSaveMode()) {
      return;
    }
    if (!this.isGeneralInfoValid()) {
      return;
    }
    const data = this.employeeFacade.getFormDataSnapshot();
    console.log('Employee profile save payload', {
      mode: this.viewMode,
      ...data,
    });
  }

  onApprove(): void {
    if (!this.isApproveRegisterMode()) {
      return;
    }
  }

  onReject(): void {
    if (!this.isApproveRegisterMode()) {
      return;
    }
  }

  onComplete(): void {
    if (!this.isRegisterMode()) {
      return;
    }
  }

  onCancel(): void {
    if (!this.isRegisterMode()) {
      return;
    }
  }

  onSaveDraft(): void {
    if (!this.isRegisterMode()) {
      return;
    }
  }

  onBack(): void {
    this.location.back();
  }

  public isSaveMode(): boolean {
    return this.viewMode === 'create' || this.viewMode === 'edit';
  }

  public isRegisterMode(): boolean {
    return this.viewMode === 'register';
  }

  public isApproveRegisterMode(): boolean {
    return this.viewMode === 'approve-register';
  }

  private isGeneralInfoValid(): boolean {
    const state = this.employeeFacade.generalInfoTabState();
    if (!state) {
      this.ts.showWarning('Chưa có dữ liệu thông tin chung.');
      return false;
    }
    if (!state.isFormValid) {
      this.generalInfoTab?.focusFirstInvalidControl();
      this.ts.showWarning('Vui lòng nhập đủ thông tin chung bắt buộc.');
      return false;
    }
    if (!state.hasPositionHistoryRow) {
      this.ts.showWarning('Thông tin chức vụ cần đầy đủ dữ liệu cho ít nhất 1 dòng.');
      return false;
    }
    if (!state.hasEducationRow) {
      this.ts.showWarning('Cần có ít nhất 1 dòng trình độ học vấn.');
      return false;
    }
    return true;
  }
}
