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
  AuthorizedInfo,
  EmployeeInfo,
  AuthorizedEmployeeModalData,
  AuthorizedInfoTab,
  EmployeeMode,
} from '@/interfaces/employee-tabs.interface';

import { EmployeeFacade } from '@/services/employee.facade';

import { AuthorizedEmployeeInfoModalComponent } from './authorized-employee-info-modal/authorized-employee-info-modal.component';

@Component({
  selector: 'app-employee-authorization-info-tab',
  imports: [CommonModule, TbFeComponent, BtnComponent],
  templateUrl: './employee-authorization-info-tab.component.html',
  styleUrl: './employee-authorization-info-tab.component.scss',
  standalone: true,
})
export class EmployeeAuthorizationInfoTabComponent implements OnInit {
  private readonly dialog = inject(MatDialog);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly employeeFacade = inject(EmployeeFacade);

  @Input() viewMode: EmployeeMode = 'view';

  authorizedInfo: AuthorizedInfo[] = [];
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

  columnsAuthorizedInfo: ColumnsTbfeConfig[] = [
    {
      key: 'authFromEmployeeCode',
      label: 'Mã nhân viên nhận ủy quyền',
      type: 'text',
    },
    {
      key: 'employeeName',
      label: 'Tên nhân viên',
      type: 'text',
    },
    {
      key: 'orgUnitName',
      label: 'Phòng ban',
      type: 'text',
    },
    {
      key: 'positionName',
      label: 'Chức vụ',
      type: 'text',
    },
    {
      key: 'authDecisionNo',
      label: 'Quyết định ủy quyền số',
      type: 'text',
    },
    {
      key: 'authContent',
      label: 'Nội dung',
      type: 'text',
    },
    {
      key: 'validFrom',
      label: 'Ngày hiệu lực',
      type: 'text',
    },
    {
      key: 'validTo',
      label: 'Ngày hết hiệu lực',
      type: 'text',
    },
  ];

  actionsAuthorizedInfo: ActionTbfeConfig[] = [
    {
      type: 'edit',
      onClick: (row: AuthorizedInfo) => this.editAuthorizedInfoRow(row),
    },
    {
      type: 'delete',
      onClick: (row: AuthorizedInfo) => this.deleteAuthorizedInfoRow(row),
    },
  ];

  get isEditable(): boolean {
    return this.viewMode === 'create' || this.viewMode === 'edit';
  }

  ngOnInit(): void {
    this.syncAuthorizedInfoToFacade();
  }

  viewAuthorizedInfoRow(row: EmployeeInfo): void {
    this.dialog.open(AuthorizedEmployeeInfoModalComponent, {
      data: {
        action: Action.VIEW,
        data: row,
      },
      ...MODAL_SIZE.LARGE,
    });
  }
  addAuthorizedInfoRow(): void {
    const dialogRef = this.dialog.open(AuthorizedEmployeeInfoModalComponent, {
      data: {
        action: Action.ADD,
        data: null,
      },
      ...MODAL_SIZE.LARGE,
    });
    dialogRef.afterClosed().subscribe((result: AuthorizedEmployeeModalData) => {
      if (!result || result.action !== Action.ADD) {
        return;
      }

      this.authorizedInfo = [...this.authorizedInfo, result.data];
      this.cdr.detectChanges();
      this.syncAuthorizedInfoToFacade();
    });
  }
  editAuthorizedInfoRow(row: AuthorizedInfo): void {
    const index = this.authorizedInfo.indexOf(row);
    const dialogRef = this.dialog.open(AuthorizedEmployeeInfoModalComponent, {
      data: {
        action: Action.EDIT,
        data: row,
      },
      ...MODAL_SIZE.LARGE,
    });
    dialogRef.afterClosed().subscribe((result: AuthorizedEmployeeModalData) => {
      if (!result || result.action !== Action.EDIT) {
        return;
      }
      this.authorizedInfo = this.authorizedInfo.map((item, itemIndex) => {
        if (itemIndex !== index) {
          return item;
        }
        return result.data;
      });
      this.cdr.detectChanges();
      this.syncAuthorizedInfoToFacade();
    });
  }
  deleteAuthorizedInfoRow(row: AuthorizedInfo): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Xác nhận xóa',
        message: `Bạn có chắc chắn muốn xóa thông tin này không?`,
      },
      ...MODAL_SIZE.SMALL,
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        const index = this.authorizedInfo.indexOf(row);
        if (index < 0) {
          return;
        }
        this.authorizedInfo.splice(index, 1);
        this.authorizedInfo = [...this.authorizedInfo];
        this.cdr.detectChanges();
        this.syncAuthorizedInfoToFacade();
      }
    });
  }

  private syncAuthorizedInfoToFacade(): void {
    const data: AuthorizedInfoTab = {
      authorizedInfo: this.authorizedInfo,
    };
    this.employeeFacade.setAuthorizedInfoTab(data);
  }
}
