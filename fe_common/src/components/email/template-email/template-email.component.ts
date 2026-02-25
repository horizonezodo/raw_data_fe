import { ChangeDetectorRef, Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';

import { finalize, Subject, takeUntil } from 'rxjs';
import { TemplateEmailDetailComponent } from './template-email-detail/template-email-detail.component';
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
import { EmailTemplateService } from '@/services/email-template.service';
import { EmailTemplateModel } from '@/interfaces/email-template.interface';

@Component({
  selector: 'app-template-email',
  imports: [TitleFlexComponent, BtnComponent, TbBeComponent],
  templateUrl: './template-email.component.html',
  styleUrl: './template-email.component.scss',
})
export class TemplateEmailComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  private readonly md = inject(MatDialog);
  private readonly mailService = inject(EmailTemplateService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly destroyed$ = new Subject<void>();

  readonly title = 'Thông tin Cấu hình Mail';
  readonly subtitle = 'Danh sách Cấu hình mail';
  pageSizes = [5, 10, 25, 100];
  isLoading = false;
  pageSize = 10;
  totalElements = 0;
  currentPage = 0;
  data: EmailTemplateModel[] = [];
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

  columns: ColumnsTbbeConfig[] = [
    { key: 'mailTemplateCode', label: 'Mã code mail' },
    { key: 'mailTemplateName', label: 'Tên cấu hình mail' },
    { key: 'mailSubject', label: 'Tiêu đề mail' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: EmailTemplateModel) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: EmailTemplateModel) => this.openConfirmDelete(row),
    },
  ];

  ngOnInit(): void {
    this.getAll();
  }
  getAll() {
    this.isLoading = true;
    this.mailService
      .getAll(this.searchFilter)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (res: any) => {
          this.data = res.data.content;
          this.totalElements = res.data.totalElements;
        },
        error: () => {
          this.toastService.showError('Lỗi tải dữ liệu danh sách cấu hình mail', 'Thất bại');
        },
      });
  }

  onAdd(): void {
    const emptyData = {} as EmailTemplateModel;
    this.openModal(emptyData, Action.ADD);
  }

  openModal(data?: EmailTemplateModel, action?: string): void {
    const dialogRef = this.md.open(TemplateEmailDetailComponent, {
      data: { data, action },
      ...MODAL_SIZE.MEDIUM,
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe((result) => {
        if (result) {
          this.getAll();
        }
      });
  }

  openConfirmDelete(row: EmailTemplateModel) {
    const dialogRef = this.md.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          if (row.mailTemplateCode) {
            this.deleteItem(row.mailTemplateCode);
          } else {
            this.toastService.showError('Mã code mail không hợp lệ', 'Thất bại');
          }
        }
      },
    });
  }

  deleteItem(mailTemplateCode: string): void {
    this.mailService.delete(mailTemplateCode).subscribe({
      next: () => {
        this.getAll();
        this.toastService.showSuccess('Xóa thành công', 'Thành công');
      },
      error: () => {
        this.toastService.showError('Xóa thất bại', 'Lỗi');
      },
    });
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
          key: col.key,
          value: col.label,
        })),
      };
      this.mailService.downloadExcel(fileName, params).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: () => {
          this.toastService.showError('Lỗi tải file', 'Thất bại');
        },
      });
    }
  }

  private resetPagination(): void {
    this.currentPage = 0;
    this.pageSize = 10;

    if (this.paginator) {
      this.paginator.pageIndex = 0;
      this.paginator._changePageSize(this.pageSize);
    }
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
    this.getAll();
  }

  onView(row: EmailTemplateModel) {
    this.openModal(row, Action.VIEW);
  }
}
