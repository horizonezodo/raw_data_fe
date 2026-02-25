import { ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import {
  Labels,
  SystemParamResponse,
  SystemParamService
} from 'admin/data-access';
import { Action, Columns, OptionTable, PageResponse,  ToastService } from '@mfe/service-common';
import { ReplaySubject, takeUntil } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { MODAL_SIZE } from 'regex';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { SystemParamDetailComponent } from './system-param-detail/system-param-detail.component';

@Component({
  selector: 'lib-system-param',
  templateUrl: './system-param.component.html',
  styleUrls: ['./system-param.component.scss'],
})
export class SystemParamComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  readonly title = 'Thông tin tham số';
  readonly subtitle = 'Danh sách tham số hệ thống';
  pageSizes = [5, 10, 25, 100];

  isLoading = false;
  pageSize: number = 10;
  totalItems: number = 0;
  currentPage: number = 0;
  dataTable: SystemParamResponse[] = [];
  searchFilter: string = '';

  columns: Columns[] = [
    { name: 'paramCode', label: 'Mã tham số' },
    { name: 'paramName', label: 'Tên tham số' },
    { name: 'paramValue', label: 'Giá trị' },
    { name: 'valueDescription', label: 'Mô tả' },
    { name: 'orgName', label: 'Chi nhánh' },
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
        onClick: (row: SystemParamResponse) => this.openModal(row, Action.EDIT),
      },
      {
        icon: 'delete',
        color: 'warn',
        onClick: (row: SystemParamResponse) => this.openConfirmDelete(row),
      },
    ]
  };

  private readonly destroyed$ = new ReplaySubject<boolean>(1);

  constructor(
    private md: MatDialog,
    private systemParamService: SystemParamService,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService,

  ) {}

  ngOnInit(): void {

    this.loadData();

  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }

  openModal(data?: SystemParamResponse, action?: string): void {
    const dialogRef = this.md.open(SystemParamDetailComponent, {
      data: { data, action },
      width: MODAL_SIZE.LARGE.width,
      height: MODAL_SIZE.LARGE.height,
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe((result) => {
        if (result) {
          this.onResetPaginator();
          this.loadData();
        }
      });
  }

  openConfirmDelete(row: SystemParamResponse) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.md.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res && row.id) {
            this.onDeleteItem(row.id);
        }
      },
    });
  }

  onSearchAll(event: string) {
    this.searchFilter = event;
    this.onResetPaginator();
    this.loadData();
  }

  onResetPaginator(): void {
    this.currentPage = 0;
    this.pageSize = 10;
  }

  downloadExcel(event: boolean) {
    if (event) {
      const fileName = 'Danh_sach_tham_so_he_thong';
      const labels: Labels[] = this.columns.map((item) => ({
        key: item.name,
        value: item.label,
      }));
      this.systemParamService
        .downloadExcel(this.searchFilter, labels)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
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

  onPageChange(event: PageEvent) {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadData();
  }

  loadData() {
    const searchFilter = {
      filter: this.searchFilter,
      pageable: {
        page: this.currentPage,
        size: this.pageSize,
      },
    };
    this.systemParamService.searchSystemParams(searchFilter).pipe(takeUntil(this.destroyed$))
      .subscribe({
      next: (res: any) => {

        this.totalItems = res.totalElements;
        this.dataTable = res.content;
        this.pageSize = res.pageable.pageSize;
        this.currentPage = res.pageable.pageNumber;
        this.cdr.detectChanges();

      },
      error: (err: any) => {
        this.toastService.showError('Lỗi tải danh sách tham số hệ thống', 'Errors');
        this.isLoading = false;
        this.dataTable = [];
        this.cdr.detectChanges();
      }
    })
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

  onRowDoubleClick(row: SystemParamResponse): void {
    this.openModal(row, Action.VIEW);
  }

  onViewAll(): void {
    this.isLoading = true;

    const params = {
      filter: this.searchFilter,
      pageable: {
        page: this.currentPage,
        size: this.totalItems || 9999,
      },
    };
    this.systemParamService.searchSystemParams(params).pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: PageResponse<SystemParamResponse[]>) => {
          this.totalItems = res.totalElements;
          this.dataTable = res.content;
          this.currentPage = res.pageNumber;
          this.totalItems = res.totalElements;
          if (!this.pageSizes.includes(this.totalItems)) {
            this.pageSizes = [...this.pageSizes, this.totalItems].sort(
              (a, b) => a - b
            );
          }
          this.pageSize = this.totalItems;
          this.currentPage = 0;
          this.isLoading = false;
          this.cdr.detectChanges();

        },
        error: (err: any) => {
          this.toastService.showError('Lỗi tải danh sách tham số hệ thống', 'Errors');
          this.isLoading = false;
          this.dataTable = [];
          this.cdr.detectChanges();
        }
      })
  }

  onDeleteItem(id: number): void {
    this.systemParamService.delete(id).subscribe({
      next: () => {
        this.loadData();
        this.toastService.showSuccess('Xóa thành công', 'Success');
      },
      error: () => {
        this.toastService.showError('Xóa thất bại', 'Errors');
      },
    });
  }
}
