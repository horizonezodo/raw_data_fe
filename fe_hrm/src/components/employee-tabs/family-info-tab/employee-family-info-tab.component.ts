import { CommonModule } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { Component, inject, ChangeDetectorRef, OnInit, Input } from '@angular/core';

import {
  Action,
  TbfeConfig,
  MODAL_SIZE,
  TbFeComponent,
  ActionTbfeConfig,
  ColumnsTbfeConfig,
  BtnComponent,
  ConfirmDialogComponent,
} from '@epas/core';

import {
  FamilyInfoModalData,
  FamilyInfo,
  FamilyInfoTab,
  EmployeeMode,
} from '@/interfaces/employee-tabs.interface';

import { EmployeeFacade } from '@/services/employee.facade';

import { FamilyInfoModalComponent } from './family-info-modal/family-info-modal.component';

@Component({
  selector: 'app-employee-family-info-tab',
  imports: [CommonModule, TbFeComponent, BtnComponent],
  templateUrl: './employee-family-info-tab.component.html',
  styleUrl: './employee-family-info-tab.component.scss',
  standalone: true,
})
export class EmployeeFamilyInfoTabComponent implements OnInit {
  private readonly dialog = inject(MatDialog);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly employeeFacade = inject(EmployeeFacade);

  @Input() viewMode: EmployeeMode = 'view';

  familyInfo: FamilyInfo[] = [];
  keywordSearch = '';
  pageSize = 10;
  currentPage = 0;
  totalItems = 0;
  isLoading = false;
  pageSizes = [5, 10, 25, 100];
  tbConfig: TbfeConfig = {
    sort: false,
    paginator: true,
    selectedOne: false,
    add: false,
    downloadExcel: false,
    search: false,
    viewColumn: false,
    showHeader: false,
  };

  columnsFamilyInfo: ColumnsTbfeConfig[] = [
    {
      key: 'relationCode',
      label: 'Quan hệ',
      type: 'text',
    },
    {
      key: 'fullName',
      label: 'Họ tên',
      type: 'text',
    },
    {
      key: 'dateOfBirth',
      label: 'Ngày sinh',
      type: 'text',
    },
    {
      key: 'mobileNumber',
      label: 'Số điện thoại',
      type: 'text',
    },
    {
      key: 'address',
      label: 'Địa chỉ',
      type: 'text',
    },
    {
      key: 'isDependent',
      label: 'Người phụ thuộc',
      type: 'text',
    },
  ];

  actionsFamilyInfo: ActionTbfeConfig[] = [
    {
      type: 'edit',
      onClick: (row: FamilyInfo) => this.editFamilyInfoRow(row),
    },
    {
      type: 'delete',
      onClick: (row: FamilyInfo) => this.deleteFamilyInfoRow(row),
    },
  ];

  get isEditable(): boolean {
    return this.viewMode === 'create' || this.viewMode === 'edit';
  }

  ngOnInit(): void {
    this.syncFamilyInfoToFacade();
  }

  viewFamilyInfoRow(row: FamilyInfo): void {
    this.dialog.open(FamilyInfoModalComponent, {
      data: {
        action: Action.VIEW,
        data: row,
      },
      ...MODAL_SIZE.EXTRA_LARGE,
    });
  }
  addFamilyInfoRow(): void {
    const dialogRef = this.dialog.open(FamilyInfoModalComponent, {
      data: {
        action: Action.ADD,
        data: null,
      },
      ...MODAL_SIZE.EXTRA_LARGE,
    });
    dialogRef.afterClosed().subscribe((result: FamilyInfoModalData) => {
      if (!result || result.action !== Action.ADD) {
        return;
      }

      this.familyInfo = [...this.familyInfo, result.data];
      this.cdr.detectChanges();
      this.syncFamilyInfoToFacade();
    });
  }
  editFamilyInfoRow(row: FamilyInfo): void {
    const index = this.familyInfo.indexOf(row);
    const dialogRef = this.dialog.open(FamilyInfoModalComponent, {
      data: {
        action: Action.EDIT,
        data: row,
      },
      ...MODAL_SIZE.EXTRA_LARGE,
    });
    dialogRef.afterClosed().subscribe((result: FamilyInfoModalData) => {
      if (!result || result.action !== Action.EDIT) {
        return;
      }
      this.familyInfo = this.familyInfo.map((item, itemIndex) => {
        if (itemIndex !== index) {
          return item;
        }
        return result.data;
      });
      this.cdr.detectChanges();
      this.syncFamilyInfoToFacade();
    });
  }
  deleteFamilyInfoRow(row: FamilyInfo): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Xác nhận xóa',
        message: `Bạn có chắc chắn muốn xóa thông tin này không?`,
      },
      ...MODAL_SIZE.SMALL,
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        const index = this.familyInfo.indexOf(row);
        if (index < 0) {
          return;
        }
        this.familyInfo.splice(index, 1);
        this.familyInfo = [...this.familyInfo];
        this.cdr.detectChanges();
        this.syncFamilyInfoToFacade();
      }
    });
  }

  private syncFamilyInfoToFacade(): void {
    const data: FamilyInfoTab = {
      familyInfo: this.familyInfo,
    };
    this.employeeFacade.setFamilyInfoTab(data);
  }
}
