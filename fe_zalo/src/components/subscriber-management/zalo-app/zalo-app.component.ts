import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  inject,
} from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ReplaySubject, takeUntil, Observable, of, throwError } from 'rxjs';
import { catchError, switchMap, tap, retry, take } from 'rxjs/operators';
import { ZaloAppDetailComponent } from './zalo-app-detail/zalo-app-detail.component';
import { PageEvent } from '@angular/material/paginator';
import { CommonModule } from '@angular/common';
import { ZaloApp, ZaloAppSearch } from '@/interfaces/zalo-app.interface';
import { DviItem, ZOA } from '@/interfaces/ZOA.interface';
import { ZaloAppService } from '@/services/zalo-app.service';
import { ZOAService } from '@/services/ZOA.service';
import { ToastService, MODAL_SIZE, ConfirmDialogComponent, SearchFilter, TitleFlexComponent, BtnComponent, TbBeComponent, ActionTbbeConfig, ColumnsTbbeConfig, TbbeConfig, SearchChangedEvent } from '@epas/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { NgSelectComponent } from '@ng-select/ng-select';
@Component({
  selector: 'lib-zalo-app',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatDialogModule,
    MatExpansionModule,
    TitleFlexComponent,
    BtnComponent,
    NgSelectComponent,
    TbBeComponent
  ],
  templateUrl: './zalo-app.component.html',
  styleUrls: ['./zalo-app.component.scss'],
})
export class ZaloAppComponent implements OnInit, OnDestroy {

  // ======================
  // Inject dependencies
  // ======================
  private fb = inject(FormBuilder);
  private dialog = inject(MatDialog);
  private zaloAppService = inject(ZaloAppService);
  private ZOAService = inject(ZOAService);
  private cdr = inject(ChangeDetectorRef);
  private toastService = inject(ToastService);

  // ======================
  // Component state
  // ======================
  title = 'Zalo app';
  subtitle = 'Danh sách Zalo app';
  formSearch!: FormGroup;

  data!: ZaloApp[];
  length = 50;
  pageSize = 10;
  pageIndex = 0;
  pageSizeOptions = [5, 10, 25, 50];
  isLoading = true;
  searchFilter!: SearchFilter;

  listDvi!: DviItem[];
  selectedDvi: string = '';

  private destroyed$ = new ReplaySubject<boolean>(1);
  columns: ColumnsTbbeConfig[] = [
    { key: 'appId', label: 'APP ID' },
    { key: 'appName', label: 'Tên app' },
    { key: 'maDvi', label: 'Mã đơn vị' },
    { key: 'tenDvi', label: 'Tên đơn vị' },
    {
      key: 'tthaiNvu',
      label: 'Trạng thái nghiệp vụ',
    },
  ];

  actions: ActionTbbeConfig[] = [
    {
      label: 'Xem',
      icon: 'visibility',
      colorIcon: 'primary',
      type: 'view',
      onClick: (row: ZaloApp) => this.openModal(row, 'VIEW'),
    },
    {
      label: 'Chỉnh sửa',
      icon: 'edit',
      colorIcon: 'primary',
      type: 'edit',
      onClick: (row: ZaloApp) => this.openModal(row, 'EDIT'),
    },
    {
      label: 'Xóa',
      icon: 'delete',
      colorIcon: 'warn',
      type: 'delete',
      onClick: (row: ZaloApp) => this.openConfirmDelete(row),
    },
  ];

  tbConfig: TbbeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
    showHeader: true,
  };


  // ======================
  // Lifecycle
  // ======================

  ngOnInit() {
    this.initForm();
    this.onSearch();
    this.loadDvi();
  }

  ngOnDestroy() {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }

  // ======================
  // FORM
  // ======================
  initForm() {
    this.formSearch = this.fb.group({
      maDvi: [''],
      appId: [''],
    });
  }

  // ======================
  // Load Đơn vị
  // ======================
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
      }),
      switchMap(() => of(this.listDvi)),
      catchError((err) => throwError(() => err))
    );
  }

  // ======================
  // Filter
  // ======================
  private filter(): ZaloAppSearch {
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

  // ======================
  // Search
  // ======================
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
      },
    });
  }
  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.searchFilter.filter = dataSearch.searchTerm;
    this.searchFilter.pageable = {
      page: dataSearch.paginator.pageIndex,
      size: dataSearch.paginator.pageSize
    };
    this.onSearch();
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
        },
        error: () => {
          this.toastService.showError('Lỗi tải dữ liệu!', 'Thất bại');
          this.isLoading = false;
        },
      });
  }

  // ======================
  // Refresh
  // ======================
  onRefresh() {
    this.formSearch.reset();
    this.onSearch();
  }

  // ======================
  // Download Excel
  // ======================
  downloadExcel(event: boolean) {
    if (!event) return;

    const searchValue = this.filter();
    searchValue.label = this.columns.map((col) => col.label);
    const fileName = 'Danh sách app zalo';

    this.zaloAppService.downloadExcel(searchValue, fileName).subscribe({
      next: (res) => {
        const blob = res.body as Blob;
        this.saveFile(blob, fileName.concat('.xlsx'));
      },
      error: () => {
        this.toastService.showError('Lỗi tải file', 'Errors');
      },
    });
  }

  private saveFile(blob: Blob, fileName: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // ======================
  // Open Modal
  // ======================
  openModal(data?: ZaloApp, action?: string) {
    if (this.listDvi?.length > 0) {
      this._openModal(data, action);
    } else {
      this.loadDviAndOpenModal(data, action);
    }
  }

  private loadDviAndOpenModal(data?: ZaloApp, action?: string) {
    this.loadDvi()
      .pipe(
        retry(1),
        catchError(() => {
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
        if (res) this.onSearch();
      },
    });
  }

  // ======================
  // Delete
  // ======================
  openConfirmDelete(row: ZaloApp) {
    const sizeModal = MODAL_SIZE.XS;

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) this.deleteItem(row.appId);
      },
    });
  }

  deleteItem(appId: string) {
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

  // ======================
  // Pagination
  // ======================
  handlePageEvent(e: PageEvent) {
    this.length = e.length;
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
  }
}
