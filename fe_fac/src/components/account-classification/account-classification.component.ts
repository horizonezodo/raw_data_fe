import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {
  Action,
  ActionTbbeConfig,
  BtnComponent,
  ColumnsTbbeConfig,
  ConfirmDialogComponent,
  MODAL_SIZE,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';

import { ReplaySubject, takeUntil } from 'rxjs';
import { CtgCfgAccClass } from '@/interfaces/ctg-cfg-acc-class.interface';
import { CtgCfgAccClassService } from '@/services/ctg-cfg-acc-class.service';
import { TabGroupComponent } from './tab-group/tab-group.component';
import { FacCfgAccClassCoaMapService } from '@/services/acc-class-coa-map.service';

@Component({
  selector: 'app-account-classification',
  imports: [TbBeComponent, TitleFlexComponent, BtnComponent],
  templateUrl: './account-classification.component.html',
})
export class AccountClassificationComponent implements OnInit, OnDestroy {
  title = 'Phân loại tài khoản';
  subtitle = 'Danh sách phân loại tài khoản';
  dataTable!: CtgCfgAccClass[];
  pageSize = 10;
  currentPage = 0;
  totalItems = 0;
  isLoading = true;
  keywordSearch = '';
  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  private readonly dialog = inject(MatDialog);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly accClassService = inject(CtgCfgAccClassService);
  private readonly accCoaMapService = inject(FacCfgAccClassCoaMapService);
  ngOnInit(): void {
    this.getData();
  }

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
    { key: 'accClassCode', label: 'Mã phân loại', width: '150px' },
    { key: 'accClassName', label: 'Tên phân loại', width: '150px' },
    { key: 'description', label: 'Mô tả' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: CtgCfgAccClass) =>
        this.openModal(row, Action.EDIT, 'Sửa thông tin phân loại tài khoản'),
    },
    {
      type: 'delete',
      onClick: (row: CtgCfgAccClass) => this.openConfirmDelete(row),
    },
  ];

  openModal(data?: any, action?: string, title?: string) {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(TabGroupComponent, {
      data: { data, action: action, title: title },
      width: sizeModal.width,
      height: sizeModal.height,
      minWidth: sizeModal.width,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.getData();
        }
      },
    });
  }

  onAdd() {
    this.openModal(null, Action.ADD, 'Thêm mới thông tin phân loại tài khoản');
  }

  onRowClick(data: any) {
    this.openModal(data, Action.VIEW, 'Xem chi tiết thông tin phân loại tài khoản');
  }

  openConfirmDelete(row: CtgCfgAccClass) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteItem(row.id);
          this.deleteMapping(row.accClassCode);
        }
      },
    });
  }

  downloadExcel(event: boolean) {
    let params: any = {
      keyword: this.keywordSearch,
    };
    if (event) {
      const fileName = 'Danh sách phân loại tài khoản';
      params = {
        ...params,
        fileName: fileName,
      };
      this.accClassService.downloadExcel(params).subscribe({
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

  deleteItem(id: number): void {
    this.accClassService.delete(id).subscribe({
      next: () => {
        this.getData();
        this.toastService.showSuccess('Xóa thành công');
      },
      error: () => {
        this.toastService.showError('Xóa thất bại', 'Errors');
      },
    });
  }

  deleteMapping(accClassCode: string): void {
    this.accCoaMapService.delete(accClassCode).subscribe({
      next: () => {
        this.toastService.showSuccess('Xóa thành công');
      },
      error: () => {
        this.toastService.showError('Xóa thất bại', 'Errors');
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

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }

  getData() {
    this.isLoading = true;

    const params: any = {
      keyword: this.keywordSearch,
      page: this.currentPage,
      size: this.pageSize,
    };

    this.accClassService
      .searchAll(params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.dataTable = res.data.content;
          this.totalItems = res.data.totalElements;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.toastService.showError(err.message || 'Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.currentPage = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.keywordSearch = dataSearch.searchTerm ?? this.keywordSearch;
    this.getData();
  }
}
