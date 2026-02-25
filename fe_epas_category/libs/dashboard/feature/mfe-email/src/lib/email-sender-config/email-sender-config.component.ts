import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';

import {
  Action,
  Columns,
  OptionTable,
  SearchFilter,
  ToastService,
} from '@mfe/service-common';

import { EmailSenderConfig, EmailSenderConfigService } from 'admin/data-access';

import { MODAL_SIZE } from 'regex';
import { ReplaySubject, takeUntil } from 'rxjs';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { EmailSenderConfigDetailComponent } from '../email-sender-config-detail/email-sender-config-detail.component';

@Component({
  selector: 'lib-email-sender-config',
  templateUrl: './email-sender-config.component.html',
  styleUrls: ['./email-sender-config.component.scss'],
})
export class EmailSenderConfigComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  readonly title = 'Thông tin Cấu hình mail gửi';
  readonly subtitle = 'Danh sách Cấu hình mail gửi';
  pageSizes = [5, 10, 25, 100];

  isLoading = false;
  pageSize: number = 10;
  totalItems: number = 0;
  currentPage: number = 0;
  emailSenderConfig: EmailSenderConfig[] = [];
  searchFilter = new SearchFilter();

  columns: Columns[] = [
    { name: 'mailCode', label: 'Mã Email' },
    { name: 'mailFrom', label: 'Địa chỉ Email' },
    { name: 'mailFromName', label: 'Tên người gửi' },
    { name: 'mailPassword', label: 'Mật khẩu' },
    { name: 'host', label: 'Host' },
    { name: 'port', label: 'Port' },
  ];

  options: OptionTable = {
    sort: true,
    paginator: true,
    selectAll: false,
    selectOne: false,
    add: false,
    download: true,
    deleteAll: false,
    search: true,
    action: [
      {
        icon: 'edit',
        color: 'primary',
        onClick: (row: EmailSenderConfig) => this.openModal(row, Action.EDIT),
      },
      {
        icon: 'delete',
        color: 'warn',
        onClick: (row: EmailSenderConfig) => this.openConfirmDelete(row),
      },
    ],
  };

  private readonly destroyed$ = new ReplaySubject<boolean>(1);

  constructor(
    private md: MatDialog,
    private emailSenderConfigService: EmailSenderConfigService,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadEmailTemplate();
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }

  loadEmailTemplate(resetPagination = false): void {
    this.isLoading = true;

    if (resetPagination) {
      this.resetPagination();
    }

    const params = {
      pageable: {
        page: this.currentPage,
        size: this.pageSize,
      },
      filter: this.searchFilter.filter,
      labels: this.columns.map((col) => ({ key: col.name, value: col.label })),
    };

    this.emailSenderConfigService
      .getAll(params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.emailSenderConfig = res.data.content;
          this.totalItems = res.data.totalElements;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.toastService.showError(
            'Lỗi khi tải danh sách cấu hình mail',
            err?.message || 'Errors'
          );
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  onViewAll(): void {
    this.isLoading = true;

    const params = {
      filter: this.searchFilter.filter,
      pageable: {
        page: this.currentPage,
        size: this.totalItems || 999,
      },
    };

    this.emailSenderConfigService
      .getAll(params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          if (res.status === 200 && res.data) {
            this.emailSenderConfig = res.data.content;
            this.totalItems = res.data.totalElements;
            if (!this.pageSizes.includes(this.totalItems)) {
              this.pageSizes = [...this.pageSizes, this.totalItems].sort(
                (a, b) => a - b
              );
            }
            this.pageSize = this.totalItems;
            this.currentPage = 0;
          }
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.toastService.showError(
            'Lỗi khi tải danh sách cấu hình mail',
            err?.message || 'Errors'
          );
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  onSearchAll(filter: string): void {
    this.searchFilter.filter = filter;
    this.loadEmailTemplate(true);
  }

  openModal(data?: EmailSenderConfig, action?: string): void {
    const dialogRef = this.md.open(EmailSenderConfigDetailComponent, {
      data: { data, action },
      width: MODAL_SIZE.LARGE.width,
      height: MODAL_SIZE.LARGE.height,
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe((result) => {
        if (result) {
          this.loadEmailTemplate();
        }
      });
  }

  onRowDoubleClick(row: EmailSenderConfig): void {
    this.openModal(row, Action.VIEW);
  }

  openConfirmDelete(row: EmailSenderConfig) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.md.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteItem(row.id);
        }
      },
    });
  }

  deleteItem(id: number): void {
    this.emailSenderConfigService.delete(id).subscribe({
      next: () => {
        this.loadEmailTemplate();
        this.toastService.showSuccess('Xóa thành công', 'Success');
      },
      error: () => {
        this.toastService.showError('Xóa thất bại', 'Errors');
      },
    });
  }

  private saveFile(blob: Blob, fileName: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  downloadExcel(event: boolean) {
    if (event) {
      const fileName = 'Danh sách cấu hình mail gửi';
      const params = {
        pageable: {
          page: this.currentPage,
          size: this.pageSize,
        },
        filter: this.searchFilter.filter,
        labels: this.columns.map((col) => ({
          key: col.name,
          value: col.label,
        })),
      };
      this.emailSenderConfigService.downloadExcel(fileName, params).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: (err: any) => {
          this.toastService.showError('Lỗi tải file', err);
        },
      });
    }
  }

  onPageChange(event: { pageIndex: number; pageSize: number }): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadEmailTemplate();
  }

  private resetPagination(): void {
    this.currentPage = 0;
    this.pageSize = 10;

    if (this.paginator) {
      this.paginator.pageIndex = 0;
      this.paginator._changePageSize(this.pageSize);
    }
  }
}
