import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { finalize, ReplaySubject, takeUntil } from 'rxjs';
import {
  MatAccordion,
  MatExpansionPanel,
  MatExpansionPanelHeader,
} from '@angular/material/expansion';
import { MatPaginator } from '@angular/material/paginator';
import { EmailLogDetailComponent } from './email-log-detail/email-log-detail.component';
import {
  Action,
  BtnComponent,
  ColumnsTbbeConfig,
  FormFieldComponent,
  MODAL_SIZE,
  SearchChangedEvent,
  SearchFilter,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { EmailLogService } from '@/services/email-log.service';
import { EmailLog, EmailLogSearchFilter } from '@/interfaces/email-log.interface';

@Component({
  selector: 'app-email-log',
  imports: [
    CommonModule,
    TitleFlexComponent,
    MatAccordion,
    MatExpansionPanel,
    MatExpansionPanelHeader,
    FormFieldComponent,
    ReactiveFormsModule,
    FormsModule,
    BtnComponent,
    TbBeComponent,
  ],
  templateUrl: './email-log.component.html',
  styleUrl: './email-log.component.scss',
})
export class EmailLogComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  private readonly destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);
  private readonly md = inject(MatDialog);
  private readonly emailService = inject(EmailLogService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  title = 'Email Log';
  subtitle = 'Danh sách email log';
  formGroup!: FormGroup;
  isLoading = false;
  emailLog: EmailLog[] = [];

  //Pagination
  pageSizes = [5, 10, 25, 100];
  pageSize = 10;
  totalItems = 0;
  currentPage = 0;

  //Search
  globalSearchKeyword = '';

  searchFilter: SearchFilter = {
    filter: this.globalSearchKeyword,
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
    { key: 'processInstanceCode', label: 'Mã phương án' },
    { key: 'mailTemplateCode', label: 'Mã code mail' },
    { key: 'mailSubject', label: 'Tiêu đề mail' },
    {
      key: 'sendTime',
      label: 'Ngày thực hiện',
      type: 'date',
      format: 'dd/MM/yyyy hh:mm',
    },
    { key: 'mailStatus', label: 'Trạng thái' },
  ];

  mailStatuses = [
    { value: 'SUCCESS', label: 'Thành công' },
    { value: 'FAILED', label: 'Thất bại' },
    { value: 'PENDING', label: 'Đang xử lý' },
  ];

  private convertMailStatus(status: string): string {
    switch (status) {
      case 'SUCCESS':
        return 'Thành công';
      case 'FAILED':
        return 'Thất bại';
      case 'PENDING':
        return 'Đang xử lý';
      default:
        return status;
    }
  }

  // Khởi tạo form tìm kiếm nâng cao
  initForm() {
    this.formGroup = this.fb.group({
      processInstanceCode: [''],
      mailTemplateCode: [''],
      mailSubject: [''],
      mailStatus: [''],
      fromDate: [''],
      toDate: [''],
    });
  }

  ngOnInit(): void {
    this.initForm();
    this.loadData();
  }

  private getSearchParams() {
    const v = this.formGroup.value;
    const searchParams: EmailLogSearchFilter = {
      processInstanceCode: v.processInstanceCode || '',
      mailTemplateCode: v.mailTemplateCode || '',
      mailSubject: v.mailSubject || '',
      mailStatus: v.mailStatus || '',
      fromDate: v.fromDate || '',
      toDate: v.toDate || '',
      globalKeyword: this.globalSearchKeyword,
      labels: this.columns.map((col) => ({ key: col.key, value: col.label })),
      pageable: {
        page: this.currentPage,
        size: this.pageSize,
      },
    };
    return searchParams;
  }

  loadData(resetPagination = false): void {
    this.isLoading = true;
    if (resetPagination) this.resetPagination();
    const hasGlobalSearch = this.globalSearchKeyword?.trim() !== '';
    const payload = hasGlobalSearch
      ? {
          filter: this.globalSearchKeyword,
          pageable: { page: this.currentPage, size: this.pageSize },
        }
      : this.getSearchParams();
    this.emailService
      .getAll(payload)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        }),
      )
      .subscribe({
        next: this.handleSearchResponse.bind(this),
        error: this.handleSearchError.bind(this),
      });
    // }
  }
  private handleSearchResponse(res: any): void {
    if (res.status === 200 && res.data) {
      this.emailLog = res.data.content.map((item: any) => ({
        ...item,
        mailStatus: this.convertMailStatus(item.mailStatus),
      }));
      this.totalItems = res.data.totalElements;
    } else {
      this.emailLog = [];
      this.totalItems = 0;
    }
    this.isLoading = false;
    this.cdr.detectChanges();
  }

  private handleSearchError(err: any): void {
    this.toastService.showError('Lỗi tải dữ liệu', 'Errors');
    this.isLoading = false;
    this.emailLog = [];
    this.cdr.detectChanges();
  }

  onViewAll(): void {
    this.isLoading = true;
    this.emailService
      .getAll(this.searchFilter)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          if (res.status === 200 && res.data) {
            this.emailLog = res.data.content.map((item: any) => ({
              ...item,
              mailStatus: this.convertMailStatus(item.mailStatus),
            }));
            this.totalItems = res.data.totalElements;
            if (!this.pageSizes.includes(this.totalItems)) {
              this.pageSizes = [...this.pageSizes, this.totalItems].sort((a, b) => a - b);
            }
            this.pageSize = this.totalItems;
            this.currentPage = 0;
          }
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: this.handleSearchError.bind(this),
      });
  }

  onSearch(): void {
    this.globalSearchKeyword = '';
    this.loadData(true);
  }

  onSearchChange(data: SearchChangedEvent): void {
    this.globalSearchKeyword = data.searchTerm;
    this.currentPage = data.paginator?.pageIndex ?? 0;
    this.pageSize = data.paginator?.pageSize ?? this.pageSize;
    this.loadData();
  }

  private resetPagination(): void {
    this.currentPage = 0;
    this.pageSize = 10;
    if (this.paginator) {
      this.paginator.pageIndex = 0;
      this.paginator._changePageSize(this.pageSize);
    }
  }

  openModal(data?: any, action?: string) {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.md.open(EmailLogDetailComponent, {
      data: { data, action: action },
      ...sizeModal,
      width: sizeModal.width,
      height: sizeModal.height,
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          if (res) {
            this.loadData(true);
          }
        },
      });
  }

  onRowDoubleClick(row: EmailLog): void {
    this.openModal(row, Action.VIEW);
  }

  getControl(controlName: string) {
    return this.formGroup.get(controlName);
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

  downloadExcel(event: boolean): void {
    if (!event) return;

    const searchParams = this.getSearchParams();
    const fileName = 'Danh sách email log';

    this.emailService
      .downloadExcel(fileName, searchParams)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          if (res?.body) {
            this.saveFile(res.body as Blob, `${fileName}.xlsx`);
            this.toastService.showSuccess('Tải xuống thành công');
          }
        },
        error: () => {
          this.toastService.showError('Lỗi tải file', 'Errors');
        },
      });
  }

  onRefresh() {
    this.formGroup.reset();
    this.globalSearchKeyword = '';
    this.loadData(true);
  }
}
