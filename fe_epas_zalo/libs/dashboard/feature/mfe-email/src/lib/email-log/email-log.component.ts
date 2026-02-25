import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { FormBuilder, FormGroup } from '@angular/forms';

import {
  Action,
  Columns,
  OptionTable,
  ToastService,
} from '@mfe/service-common';

import {
  EmailLog,
  EmailLogSearchFilter,
  EmailLogService,
} from 'admin/data-access';

import { MODAL_SIZE } from 'regex';
import { ReplaySubject, takeUntil } from 'rxjs';
import { EmailLogDetailComponent } from '../email-log-detail/email-log-detail.component';
import { MatPaginator } from '@angular/material/paginator';

@Component({
  selector: 'lib-email-log',
  templateUrl: './email-log.component.html',
  styleUrls: ['./email-log.component.scss'],
})
export class EmailLogComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  private destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);
  formGroup: FormGroup;

  title = 'Email Log';
  subtitle = 'Danh sách email log';
  pageSizes = [5, 10, 25, 100];
  isLoading = true;
  emailLog: EmailLog[] = [];
  pageSize: number = 10;
  totalItems: number = 0;
  currentPage: number = 0;
  globalSearchKeyword: string = '';

  options: OptionTable = {
    sort: true,
    paginator: true,
    selectAll: false,
    selectOne: false,
    add: false,
    download: true,
    deleteAll: false,
    search: true,
  };

  columns: Columns[] = [
    { name: 'processInstanceCode', label: 'Mã phương án' },
    { name: 'mailTemplateCode', label: 'Mã code mail' },
    { name: 'mailSubject', label: 'Tiêu đề mail' },
    {
      name: 'sendTime',
      label: 'Ngày thực hiện',
      type: 'date',
      format: 'dd/MM/yyyy hh:mm',
    },
    { name: 'mailStatus', label: 'Trạng thái' },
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

  constructor(
    private md: MatDialog,
    private sb: EmailLogService,
    private cdr: ChangeDetectorRef,
    private ts: ToastService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadData();
  }

  ngOnDestroy() {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }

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

  private getSearchParams(): any {
    const searchValue = this.formGroup?.value;
    const searchParams: EmailLogSearchFilter = {
      processInstanceCode: searchValue.processInstanceCode || '',
      mailTemplateCode: searchValue.mailTemplateCode || '',
      mailSubject: searchValue.mailSubject || '',
      mailStatus: searchValue.mailStatus || '',
      fromDate: searchValue.fromDate || '',
      toDate: searchValue.toDate || '',
      globalKeyword: this.globalSearchKeyword,
      labels: this.columns.map((col) => ({ key: col.name, value: col.label })),
      pageable: {
        page: this.currentPage,
        size: this.pageSize,
      },
    };
    return searchParams;
  }

  loadData(resetPagination: boolean = false): void {
    this.isLoading = true;

    if (resetPagination) {
      this.resetPagination();
    }

    const searchParams = this.getSearchParams();

    if (this.globalSearchKeyword && this.globalSearchKeyword.trim() !== '') {
      const searchFilter = {
        filter: this.globalSearchKeyword,
        pageable: {
          page: this.currentPage,
          size: this.pageSize,
        },
      };

      this.sb
        .getAll(searchFilter)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: this.handleSearchResponse.bind(this),
          error: this.handleSearchError.bind(this),
        });
    } else {
      this.sb
        .getAll(searchParams)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: this.handleSearchResponse.bind(this),
          error: this.handleSearchError.bind(this),
        });
    }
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
    this.ts.showError('Lỗi tải dữ liệu', 'Errors');
    this.isLoading = false;
    this.emailLog = [];
    this.cdr.detectChanges();
    console.error('Lỗi tải dữ liệu', err);
  }

  onViewAll(): void {
    this.isLoading = true;

    const params = {
      filter: this.globalSearchKeyword,
      pageable: {
        page: this.currentPage,
        size: this.totalItems || 999,
      },
    };

    this.sb
      .getAll(params)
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
        error: this.handleSearchError.bind(this),
      });
  }

  onSearch(): void {
    this.globalSearchKeyword = '';
    this.loadData(true);
  }

  onSearchAll(keyword: string): void {
    this.globalSearchKeyword = keyword.trim();
    this.loadData(true);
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

  downloadExcel(event: boolean): void {
    if (!event) return;

    const searchParams = this.getSearchParams();
    const fileName = 'Danh sách email log';

    this.sb
      .downloadExcel(fileName, searchParams)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          if (res?.body) {
            this.saveFile(res.body as Blob, `${fileName}.xlsx`);
            this.ts.showSuccess('Tải xuống thành công');
          }
        },
        error: (err: any) => {
          this.ts.showError('Lỗi tải file', 'Errors');
          console.error('Lỗi tải file', err);
        },
      });
  }

  onPageChange(event: { pageIndex: number; pageSize: number }): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadData();
  }

  onRefresh() {
    this.formGroup.reset();
    this.globalSearchKeyword = '';
    this.loadData(true);
  }
}
