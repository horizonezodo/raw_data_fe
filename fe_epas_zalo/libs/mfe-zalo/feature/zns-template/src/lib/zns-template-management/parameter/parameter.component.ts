import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { FormGroup } from '@angular/forms';

import {
  Action,
  Columns,
  OptionTable,
  SearchFilter,
  ToastService,
} from '@mfe/service-common';
import {
  Parameter,
  ParameterSearch,
  ParameterService,
  ParameterStatistics,
} from 'mfe-zalo/data-access';

import { MODAL_SIZE } from 'regex';
import { ReplaySubject, takeUntil } from 'rxjs';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { ParameterDetailComponent } from './parameter-detail/parameter-detail.component';

@Component({
  selector: 'lib-parameter',
  templateUrl: './parameter.component.html',
  styleUrls: ['./parameter.component.scss'],
})
export class ParameterComponent implements OnInit, OnDestroy {
  @ViewChild('myInput') myInputElementRef: ElementRef;
  title = 'Tham số';
  subtitle = 'Danh sách cấu tạo giá trị tham số';
  isLoading = true;
  data: Parameter[] = [];
  formSearch: FormGroup;
  pageSize: number = 10;
  totalItems: number = 0;
  currentPage: number = 0;
  searchFilter = new SearchFilter();

  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  options: OptionTable = {
    sort: true,
    paginator: true,
    selectAll: false,
    selectOne: false,
    add: true,
    download: true,
    deleteAll: false,
    search: true,
    actionDropdown: [
      {
        label: 'Sửa',
        icon: 'edit',
        color: 'primary',
        onClick: (row: Parameter) => this.openModal(row, Action.EDIT),
      },
      {
        label: 'Xóa',
        icon: 'delete',
        color: 'warn',
        onClick: (row: Parameter) => this.openConfirmDelete(row),
      },
    ],
  };

  columns: Columns[] = [
    { name: 'maCtaoGtriTso', label: 'Mã cấu tạo tham số' },
    { name: 'tenCtaoGtriTso', label: 'Tên cấu tạo tham số' },
  ];

  constructor(
    private md: MatDialog,
    private sb: ParameterService,
    private cdr: ChangeDetectorRef,
    private ts: ToastService
  ) {}

  statisticsData: ParameterStatistics = {
    total: 0,
  };

  statisticsList: { label: string; value: number }[] = [
    { label: 'Tổng số', value: this.statisticsData.total },
  ];

  ngOnInit(): void {
    this.onSearch();
  }

  private filter(page: number = this.currentPage): ParameterSearch {
    const searchValue = this.formSearch?.value;
    return {
      maCtaoGtriTso: searchValue?.maCtaoGtriTso,
      tenCtaoGtriTso: searchValue?.tenCtaoGtriTso,
      pageable: {
        page: page,
        size: this.pageSize,
      },
    };
  }

  onSearch() {
    const search = this.filter(0);
    this.sb.findAll(search).subscribe({
      next: (res: any) => {
        this.data = res.data.content;
        this.totalItems = res.data.totalElements;

        this.statisticsList = [{ label: 'Tổng số', value: this.totalItems }];

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.ts.showError('Lỗi tải dữ liệu', 'Errors');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onSearchAll(filter: string) {
    this.searchFilter.filter = filter;
    this.searchFilter.pageable = {
      page: (this.currentPage = 0),
      size: this.pageSize,
    };
    this.sb
      .searchAll(this.searchFilter)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.data = res.data.content;
          this.totalItems = res.data.totalElements;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  onRefresh() {
    this.formSearch.reset();
    this.onSearch();
  }

  downloadExcel(event: boolean) {
    if (event) {
      const searchValue = this.filter();
      searchValue.label = this.columns.map((col) => col.label);
      const fileName = 'Danh sách cấu tạo giá trị tham số';
      this.sb.downloadExcel(searchValue, fileName).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: (err: any) => {
          this.ts.showError('Lỗi tải file', err);
        },
      });
    }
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

  openModal(data?: any, action?: string) {
    const sizeModal = MODAL_SIZE.MEDIUM;
    const dialogRef = this.md.open(ParameterDetailComponent, {
      data: { data, action: action },
      panelClass: 'custom-modal',
      width: '45vw',
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.onSearch();
        }
      },
    });
  }

  openConfirmDelete(row: Parameter) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.md.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteItem(row.maCtaoGtriTso);
        }
      },
    });
  }

  deleteItem(maCauTao: string): void {
    this.sb.delete(maCauTao).subscribe({
      next: () => {
        this.onSearch();
        this.ts.showSuccess('Xóa thành công', 'Success');
      },
      error: () => {
        this.ts.showError('Xóa thất bại', 'Errors');
      },
    });
  }

  onPageChange(event: any) {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    const search = this.filter(this.currentPage);
    this.sb.findAll(search).subscribe({
      next: (res: any) => {
        this.data = res.data.content;
        this.totalItems = res.data.totalElements;

        this.statisticsList = [{ label: 'Tổng số', value: this.totalItems }];

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.ts.showError('Lỗi tải dữ liệu', 'Errors');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
