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

import { EmailTemplateService, EmailTemplate } from 'admin/data-access';

import { MODAL_SIZE } from 'regex';
import { ReplaySubject, takeUntil } from 'rxjs';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { EmailTemplateDetailComponent } from '../email-template-detail/email-template-detail.component';

@Component({
  selector: 'lib-email-template',
  templateUrl: './email-template.component.html',
  styleUrls: ['./email-template.component.scss'],
})
export class EmailTemplateComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  readonly title = 'Thông tin Cấu hình Mail';
  readonly subtitle = 'Danh sách Cấu hình mail';
  pageSizes = [5, 10, 25, 100];

  isLoading = false;
  pageSize: number = 10;
  totalItems: number = 0;
  currentPage: number = 0;
  emailTemplate: EmailTemplate[] = [];
  searchFilter = new SearchFilter();

  columns: Columns[] = [
    { name: 'mailTemplateCode', label: 'Mã code mail' },
    { name: 'mailTemplateName', label: 'Tên cấu hình mail' },
    { name: 'mailSubject', label: 'Tiêu đề mail' },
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
        onClick: (row: EmailTemplate) => this.openModal(row, Action.EDIT),
      },
      {
        icon: 'delete',
        color: 'warn',
        onClick: (row: EmailTemplate) => this.openConfirmDelete(row),
      },
    ],
  };

  private readonly destroyed$ = new ReplaySubject<boolean>(1);

  constructor(
    private md: MatDialog,
    private mailService: EmailTemplateService,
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

    this.mailService
      .getAll(params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.emailTemplate = res.data.content;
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

    this.mailService
      .getAll(params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          if (res.status === 200 && res.data) {
            this.emailTemplate = res.data.content;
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

  onRowDoubleClick(row: EmailTemplate): void {
    this.openModal(row, Action.VIEW);
  }

  openModal(data?: EmailTemplate, action?: string): void {
    const dialogRef = this.md.open(EmailTemplateDetailComponent, {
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

  openConfirmDelete(row: EmailTemplate) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.md.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          if (row.mailTemplateCode) {
            this.deleteItem(row.mailTemplateCode);
          } else {
            this.toastService.showError('Mã code mail không hợp lệ', 'Errors');
          }
        }
      },
    });
  }

  deleteItem(mailTemplateCode: string): void {
    this.mailService.delete(mailTemplateCode).subscribe({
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
      const fileName = 'Danh sách cấu hình mail';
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
      this.mailService.downloadExcel(fileName, params).subscribe({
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
