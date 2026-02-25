import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import {
  Action,
  Columns,
  OptionTable,
  SearchFilter,
  ToastService,
} from '@mfe/service-common';
import {
  DviItem,
  ZaloApp,
  ZaloAppSearch,
  ZaloAppService,
  ZOAService,
} from 'mfe-zalo/data-access';
import { ReplaySubject, takeUntil, Observable, of, throwError } from 'rxjs';
import { catchError, switchMap, take, tap, retry } from 'rxjs/operators';
import { ZaloAppDetailComponent } from './zalo-app-detail/zalo-app-detail.component';
import { MODAL_SIZE } from 'regex';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { PageEvent } from '@angular/material/paginator';

@Component({
  selector: 'lib-zalo-app',
  templateUrl: './zalo-app.component.html',
  styleUrls: ['./zalo-app.component.scss'],
})
export class ZaloAppComponent implements OnInit, OnDestroy {
  title = 'Zalo app';
  subtitle = 'Danh sách Zalo app';
  formSearch: FormGroup;
  data: ZaloApp[];
  length = 50;
  pageSize = 10;
  pageIndex = 0;
  pageSizeOptions = [5, 10, 25, 50];
  isLoading = true;
  searchFilter = new SearchFilter();
  listDvi: DviItem[];
  selectedDvi: string = '';
  // listTThaiHDong: { name: string; value: string }[] = [
  //   {
  //     name: 'Đang sử dụng',
  //     value: 'DSD',
  //   },
  //   { name: 'Ngừng sử dụng', value: 'NSD' },
  // ];

  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  options: OptionTable = {
    sort: true,
    paginator: false,
    selectAll: false,
    selectOne: false,
    add: true,
    download: true,
    deleteAll: false,
    search: true,
    actionDropdown: [
      {
        label: 'Xem',
        icon: 'visibility',
        color: 'primary',
        onClick: (row: ZaloApp) => this.openModal(row, Action.VIEW),
      },
      {
        label: 'Chỉnh sửa',
        icon: 'edit',
        color: 'primary',
        onClick: (row: ZaloApp) => this.openModal(row, Action.EDIT),
      },
      {
        label: 'Xóa',
        icon: 'delete',
        color: 'warn',
        onClick: (row: ZaloApp) => this.openConfirmDelete(row),
      },
    ],
  };

  columns: Columns[] = [
    { name: 'appId', label: 'APP ID' },
    { name: 'appName', label: 'Tên app' },
    { name: 'maDvi', label: 'Mã đơn vị' },
    { name: 'tenDvi', label: 'Tên đơn vị' },
    { name: 'tthaiNvu', label: 'Trạng thái nghiệp vụ' },
  ];

  constructor(
    private fb: FormBuilder,
    private dialog: MatDialog,
    private zaloAppService: ZaloAppService,
    private ZOAService: ZOAService,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.initForm();
    this.onSearch();
    this.loadDvi();
    // this.getListTThaiHDong();
  }

  initForm() {
    this.formSearch = this.fb.group({
      maDvi: [''],
      // tthaiNvu: [''],
      appId: [''],
    });
  }

  loadDvi(): Observable<DviItem[]> {
    return this.ZOAService.getAllDvi().pipe(
      take(1),
      tap({
        next: (res) => {
          if (res.data && typeof res.data === 'object') {
            this.listDvi = Object.entries(res.data).map(([key, value]) => ({
              maDvi: key,
              tenDvi: value as string,
            }));
          } else {
            this.listDvi = [];
          }
        },
        error: (err) => {
          console.log('Lỗi lấy danh sách tên đơn vị', err);
        },
      }),
      switchMap(() => of(this.listDvi)),
      catchError((err) => {
        return throwError(() => err);
      })
    );
  }

  private filter(): ZaloAppSearch {
    const searchValue = this.formSearch?.value;
    return {
      maDvi: this.formSearch.get('maDvi')?.value ?? '',
      appId: this.formSearch.get('appId')?.value ?? '',
      pageable: {
        page: this.pageIndex,
        size: this.pageSize,
      },
    };
  }

  onDviChange(selectedValue: string) {
    this.formSearch.patchValue({ maDvi: selectedValue });
  }

  onSearch() {
    const search = this.filter();
    this.zaloAppService.findAll(search).subscribe({
      next: (res) => {
        this.data = res.data.content;
        this.length = res.data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Thất bại');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onSearchAll(filter: string) {
    this.searchFilter.filter = filter;
    this.searchFilter.pageable = {
      page: this.pageIndex,
      size: this.pageSize,
    };
    this.zaloAppService
      .searchAll(this.searchFilter)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.data = res.data.content;
          this.length = res.data.totalElements;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi tải dữ liệu!', 'Thất bại');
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
      const fileName = 'Danh sách app zalo';
      this.zaloAppService.downloadExcel(searchValue, fileName).subscribe({
        next: (res) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: (err) => {
          console.error(err);
          this.toastService.showError('Lỗi tải file', 'Errors');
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

  openModal(data?: ZaloApp, action?: string) {
    if (Array.isArray(this.listDvi) && this.listDvi.length > 0) {
      this._openModal(data, action);
    } else {
      this.loadDviAndOpenModal(data, action);
    }
  }

  private loadDviAndOpenModal(data?: ZaloApp, action?: string) {
    this.loadDvi()
      .pipe(
        retry(1), // thử lại 1 lần nếu lỗi
        catchError((err) => {
          this.toastService.showError(
            'Lỗi tải danh sách đơn vị, vui lòng thử lại!',
            'Lỗi'
          );
          return of(null);
        })
      )
      .subscribe((list) => {
        if (Array.isArray(list) && list.length > 0) {
          this._openModal(data, action);
        }
      });
  }

  private _openModal(data?: ZaloApp, action?: string) {
    const sizeModal = MODAL_SIZE.MEDIUM;
    const dialogRef = this.dialog.open(ZaloAppDetailComponent, {
      data: {
        data: {
          ...data,
          listDvi: this.listDvi,
        },
        action: action,
      },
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

  openConfirmDelete(row: ZaloApp) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          // if (row.tthaiNvu == 'Đang sử dụng') {
          //   this.toastService.showWarning(
          //     'Không thể app đang sử dụng ',
          //     'Warring'
          //   );
          //   return;
          // }
          this.deleteItem(row.appId);
        }
      },
    });
  }

  deleteItem(appId: string): void {
    this.zaloAppService.delete(appId).subscribe({
      next: () => {
        this.onSearch();
        this.toastService.showSuccess('Xóa thành công!', 'Thành công');
      },
      error: () => {
        this.toastService.showError('Xóa thất bại!', 'Thất bại');
      },
    });
  }

  handlePageEvent(e: PageEvent) {
    this.length = e.length;
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
