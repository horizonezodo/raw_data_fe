import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';

import { finalize } from 'rxjs';
import { EmailSenderDetailComponent } from './email-sender-detail/email-sender-detail.component';
import {
  Action,
  ActionTbbeConfig,
  BtnComponent,
  ColumnsTbbeConfig,
  ConfirmDialogComponent,
  MODAL_SIZE,
  SearchChangedEvent,
  SearchFilter,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { EmailSenderConfigService } from '@/services/email-sender-config.service';
import { EmailSenderConfig } from '@/interfaces/email-sender-config.interface';

@Component({
  selector: 'app-email-sender-config',
  imports: [TitleFlexComponent, BtnComponent, TbBeComponent],
  templateUrl: './email-sender-config.component.html',
  styleUrl: './email-sender-config.component.scss',
})
export class EmailSenderConfigComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  private readonly md = inject(MatDialog);
  private readonly emailSenderConfigService = inject(EmailSenderConfigService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly title = 'Thông tin Cấu hình mail gửi';
  readonly subtitle = 'Danh sách Cấu hình mail gửi';
  pageSizes = [5, 10, 25, 100];

  isLoading = false;
  pageSize = 10;
  totalItems = 0;
  currentPage = 0;
  data: EmailSenderConfig[] = [];
  searchFilter: SearchFilter = {
    filter: '',
    pageable: {
      page: this.currentPage,
      size: this.pageSize,
    },
  };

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

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: EmailSenderConfig) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: EmailSenderConfig) => this.openConfirmDelete(row),
    },
  ];

  columns: ColumnsTbbeConfig[] = [
    { key: 'mailCode', label: 'Mã Email' },
    { key: 'mailFrom', label: 'Địa chỉ Email' },
    { key: 'mailFromName', label: 'Tên người gửi' },
    { key: 'mailPassword', label: 'Mật khẩu' },
    { key: 'host', label: 'Host' },
    { key: 'port', label: 'Port' },
  ];

  ngOnInit(): void {
    this.loadEmailTemplate();
  }

  loadEmailTemplate(resetPagination = false): void {
    this.isLoading = true;
    if (resetPagination) this.resetPagination();
    const params = {
      pageable: { page: this.currentPage, size: this.pageSize },
      filter: this.searchFilter.filter,
      labels: this.columns.map((col) => ({ key: col.key, value: col.label })),
    };

    this.emailSenderConfigService
      .getAll(params)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.isLoading = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (res: any) => {
          this.data = res.data?.content ?? [];
          this.totalItems = res.data?.totalElements ?? 0;
        },
        error: () => {
          this.toastService.showError('Lỗi khi tải danh sách cấu hình mail', 'Thất bại');
        },
      });
  }

  openModal(data?: EmailSenderConfig, action?: Action): void {
    const dialogRef = this.md.open(EmailSenderDetailComponent, {
      data: { data, action },
      ...MODAL_SIZE.LARGE,
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        if (result) this.loadEmailTemplate(true);
      });
  }
  openModalAdd() {
    const emptyData = {} as EmailSenderConfig;
    this.openModal(emptyData, Action.ADD);
  }

  onRowDoubleClick(row: EmailSenderConfig): void {
    this.openModal(row, Action.VIEW);
  }

  openConfirmDelete(row: EmailSenderConfig): void {
    const dialogRef = this.md.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((res) => {
        if (res) this.deleteItem(row.id);
      });
  }

  deleteItem(id: number): void {
    this.emailSenderConfigService
      .delete(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.toastService.showSuccess('Xóa thành công', 'Success');
          this.loadEmailTemplate();
        },
        error: () => {
          this.toastService.showError('Xóa thất bại', 'Thất bại');
        },
      });
  }

  private saveFile(blob: Blob, fileName: string): void {
    const url = globalThis.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    globalThis.URL.revokeObjectURL(url);
  }

  downloadExcel(event: boolean): void {
    if (!event) return;

    const fileName = 'Danh sách cấu hình mail gửi';
    const params = {
      pageable: { page: this.currentPage, size: this.pageSize },
      filter: this.searchFilter.filter,
      labels: this.columns.map((col) => ({ key: col.key, value: col.label })),
    };

    this.emailSenderConfigService
      .downloadExcel(fileName, params)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, `${fileName}.xlsx`);
        },
        error: () => {
          this.toastService.showError('Lỗi tải file', 'Thất bại');
        },
      });
  }

  onPageChange(event: { pageIndex: number; pageSize: number }): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadEmailTemplate();
  }

  private resetPagination(): void {
    this.currentPage = 0;
    this.pageSize = 10;
    this.paginator?.firstPage?.();
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.currentPage = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchFilter = {
      ...this.searchFilter,
      filter: dataSearch.searchTerm,
      pageable: {
        page: this.currentPage,
        size: this.pageSize,
      },
    };
    this.loadEmailTemplate();
  }
}
