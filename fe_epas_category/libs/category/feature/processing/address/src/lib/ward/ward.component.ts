import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {
  Action,
  Columns,
  OptionTable,
  SearchFilter,
  ToastService,
} from '@mfe/service-common';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { CtgInfWardModel, CtgInfWardService } from 'category-data-access';
import { MODAL_SIZE } from 'regex';
import { ReplaySubject, takeUntil } from 'rxjs';
import { WardDtlComponent } from './ward-detail/ward-detail.component';
import {
  ActionTbbeConfig,
  ColumnsTbbeConfig,
  SearchChangedEvent,
  TbbeConfig,
} from 'tb-be';

@Component({
  selector: 'lib-ward',

  templateUrl: './ward.component.html',
  styleUrls: ['./ward.component.scss'],
})
export class WardComponent implements OnInit, OnDestroy {
  title: string = 'Phường Xã';
  subTitle: string = 'Danh sách Phường Xã';

  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;
  isPageChange: boolean;
  pageSizes = [5, 10, 25, 100];
  searchFilter = new SearchFilter();

  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 0;

  selectedItem: any[];

  ctgInfWard: CtgInfWardModel[];

  tbConfig: TbbeConfig = {
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'wardCode', label: 'Mã Phường/Xã' },
    { key: 'wardName', label: 'Tên Phường/Xã' },
    { key: 'provinceCode', label: 'Mã Tỉnh/Thành' },
    { key: 'provinceName', label: 'Tên Tỉnh/Thành' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: CtgInfWardModel) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: CtgInfWardModel) => this.openConfirmDelete(row),
    },
  ];

  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private dialog: MatDialog,
    private ctgInfWardService: CtgInfWardService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  getData() {
    this.isLoading = true;

    const params: any = {
      keyword: this.searchTerm,
      page: this.pageIndex,
      size: this.pageSize,
      sort: 'wardCode,asc',
    };
    this.filter = this.searchTerm;

    this.ctgInfWardService.search(params).subscribe({
      next: (res) => {
        this.ctgInfWard = res.data.content;
        this.totalElements = res.data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Thất bại');
        console.log(err.message);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchTerm = dataSearch.searchTerm;
    this.getData();
  }

  resetPage() {
    (this.currentPage = 0), (this.pageSize = 10);
  }

  filter: string;

  downloadExcel(event: boolean) {
    if (event) {
      const fileName = 'danh sách Tỉnh thành';

      this.ctgInfWardService
        .downloadExcel(
          this.filter,
          fileName,
          this.columns.map((col) => col.label)
        )
        .subscribe({
          next: (res) => {
            const blob = res.body as Blob;
            this.saveFile(blob, fileName.concat('.xlsx'));
          },
          error: (e) => {
            this.toastService.showError('Lỗi xuất file', 'Errors');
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

  openConfirmDelete(row: CtgInfWardModel) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.deleteData(row);
        }
      },
    });
  }

  deleteData(row: CtgInfWardModel) {
    if (row.wardCode) {
      this.ctgInfWardService
        .delete(row.wardCode)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: () => {
            this.getData();
            this.toastService.showSuccess('Xóa thành công', 'Success');
          },
          error: () => {
            this.toastService.showError('Xóa thất bại', 'Errors');
          },
        });
    }
  }

  openModal(data?: any, action?: string) {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(WardDtlComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
      minWidth: sizeModal.width,
      data: { data, action: action },
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.pageIndex = 0;
         
          this.getData();
        }
      },
    });
  }
  ngOnInit(): void {
    this.getData();
  }
  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
