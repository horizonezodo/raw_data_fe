import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';

import { ReplaySubject, takeUntil } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { ProvinceDetailComponent } from './province-detail/province-detail.component';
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
import { CtgInfProvinceService } from '@/services/ctg-inf-province.service';
import { CtgInfProvinceModel } from '@/interfaces/ctg-inf-province.interface';

@Component({
  selector: 'app-province',
  templateUrl: './province.component.html',
  styleUrls: ['./province.component.scss'],
  imports: [TitleFlexComponent, BtnComponent, TbBeComponent],
})
export class ProvinceComponent implements OnInit, OnDestroy {
  private readonly dialog = inject(MatDialog);
  private readonly ctgInfProvinceService = inject(CtgInfProvinceService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);

  title = 'Tỉnh thành';
  subTitle = 'Danh sách Tỉnh thành';

  currentPage = 0;
  totalItems = 0;
  isLoading = true;
  pageIndex = 0;
  pageSize = 10;
  searchTerm = '';
  totalElements = 0;
  ctgInfProvince: CtgInfProvinceModel[] = [];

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
    { key: 'provinceCode', label: 'Mã Tỉnh/Thành' },
    { key: 'provinceName', label: 'Tên Tỉnh/Thành' },
    { key: 'taxCode', label: 'Mã thuế' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: CtgInfProvinceModel) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: CtgInfProvinceModel) => this.openConfirmDelete(row),
    },
  ];

  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  getData() {
    this.isLoading = true;

    const params: any = {
      keyword: this.searchTerm,
      page: this.pageIndex,
      size: this.pageSize,
      sort: 'provinceCode,asc',
    };
    this.filter = this.searchTerm;

    this.ctgInfProvinceService.search(params).subscribe({
      next: (res: any) => {
        this.ctgInfProvince = res.data.content;
        this.totalElements = res.data.totalElements;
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

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchTerm = dataSearch.searchTerm ?? '';
    this.getData();
  }
  //
  // resetPage() {
  //   (this.currentPage = 0), (this.pageSize = 10);
  // }

  onAdd() {
    this.openModal(null, Action.ADD);
  }

  filter = '';

  downloadExcel(event: boolean) {
    if (event) {
      const fileName = 'Danh sách Tỉnh thành';

      this.ctgInfProvinceService
        .downloadExcel(
          this.filter,
          fileName,
          this.columns.map((col) => col.label),
        )
        .subscribe({
          next: (res: any) => {
            const blob = res.body as Blob;
            this.saveFile(blob, fileName.concat('.xlsx'));
          },
          error: () => {
            this.toastService.showError('Lỗi xuất file', 'Lỗi');
          },
        });
    }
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

  openConfirmDelete(row: CtgInfProvinceModel) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.deleteData(row);
        }
      },
    });
  }

  deleteData(row: CtgInfProvinceModel) {
    if (row.provinceCode) {
      this.ctgInfProvinceService
        .delete(row.provinceCode)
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
    const dialogRef = this.dialog.open(ProvinceDetailComponent, {
      data: { data, action: action },
      ...MODAL_SIZE.LARGE,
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
