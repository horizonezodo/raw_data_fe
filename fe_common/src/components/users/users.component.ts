import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';

import { AddUserComponent } from './add-user/add-user.component';
import { ChangePassComponent } from './change-pass/change-pass.component';
import { UsersDetailsComponent } from './users-details/users-details.component';
import {
  Action,
  ActionTbbeConfig,
  BtnComponent,
  ColumnsTbbeConfig,
  ConfirmDialogComponent,
  ExportExcelRequest,
  MODAL_SIZE,
  SearchChangedEvent,
  SearchFilter,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { UserService } from '@/services/user.service';
import { User } from '@/interfaces/user.interface';

@Component({
  selector: 'app-users',
  imports: [CommonModule, TbBeComponent, TitleFlexComponent, BtnComponent],
  templateUrl: './users.component.html',
  styleUrl: './users.component.scss',
})
export class UsersComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialog = inject(MatDialog);

  isLoading = false;
  isAdd = false;
  userData: User[] = [];

  pageIndex = 0;
  pageSize = 10;
  searchTerm = '';
  totalElements = 0;
  title = 'Thông tin người dùng';
  subTitle = 'Danh sách người dùng';
  searchFilter: SearchFilter = {
    filter: '',
    pageable: {
      page: 0,
      size: 10,
    },
  };
  exportExcelRequest!: ExportExcelRequest;

  tbConfig: TbbeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    showHeader: true,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'username', label: 'Mã người dùng' },
    { key: 'fullName', label: 'Họ tên người dùng', width: '140px' },
    { key: 'email', label: 'Email' },
    { key: 'enabledText', label: 'Trạng thái' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'custom',
      icon: 'settings',
      colorIcon: '#1976d2',
      onClick: (row: User) => this.openChangePassModal(row),
    },
    {
      type: 'edit',
      onClick: (row: User) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: User) => this.openConfirmDelete(row),
    },
  ];

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.isLoading = true;

    this.searchFilter.filter = this.searchTerm;
    this.searchFilter.pageable = {
      page: this.pageIndex,
      size: this.pageSize,
    };
    this.userService.search(this.searchFilter).subscribe({
      next: (res: any) => {
        this.userData = res.content;
        this.userData = res.content.map((user: any) => ({
          ...user,
          enabledText: user.enabled ? 'Đang hoạt động' : 'Dừng hoạt động',
          fullName: user.firstName + ' ' + user.lastName,
        }));
        this.totalElements = res.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
        this.toastService.showError('Lỗi lấy dữ liệu', 'Error');
      },
    });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchTerm = dataSearch.searchTerm ?? '';
    this.getData();
  }

  downloadExcel(event: boolean) {
    if (event) {
      const exportRequest: ExportExcelRequest = {
        labels: this.columns.map((col) => ({
          key: col.key,
          value: col.label,
        })),
      };

      for (const item of exportRequest.labels) {
        if (item.key === 'enabledText') {
          item.key = 'enabled';
        }
      }

      const fileName = 'danh-sach-user';
      this.userService.downloadExcel(exportRequest, fileName).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;

          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: () => {
          this.toastService.showError('Lỗi tải file', 'Lỗi');
        },
      });
    }
  }

  private saveFile(blob: Blob, fileName: string) {
    const url = globalThis.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    globalThis.URL.revokeObjectURL(url);
  }

  async viewUser(row: User, action?: string) {
    const currentUrl = this.router.url;
    const route = `${currentUrl}/${row.id}/${action}`;
    await this.router.navigate([route]);
  }

  onAdd() {
    this.isAdd = true;
    this.openAddModal();
  }

  onView(data: User) {
    this.openModal(data, Action.VIEW);
  }

  onEdit(data: User) {
    this.openModal(data, Action.EDIT);
  }

  openChangePassModal(data: User) {
    const dialogRef = this.dialog.open(ChangePassComponent, {
      data: { userName: data.username },
      ...MODAL_SIZE.MEDIUM,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.getData();
        }
      },
    });
  }

  openModal(data?: any, action?: string) {
    const dialogRef = this.dialog.open(UsersDetailsComponent, {
      data: { data, action: action },
      ...MODAL_SIZE.EXTRA_LARGE,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.getData();
        }
      },
    });
  }

  openAddModal() {
    const dialogRef = this.dialog.open(AddUserComponent, {
      ...MODAL_SIZE.LARGE,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.getData();
        }
      },
    });
  }

  openConfirmDelete(row: User) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteData(row);
        }
      },
    });
  }

  deleteData(row: User) {
    if (row.id) {
      this.userService.delete(row.id).subscribe({
        next: () => {
          this.getData();
          this.toastService.showSuccess('Xóa user thành công', 'Success');
        },
        error: () => {
          this.toastService.showError('Xóa user thất bại', 'Errors');
        },
      });
    }
  }

  openViewDetail(rowData: User) {
    this.viewUser(rowData, Action.VIEW);
  }
}
