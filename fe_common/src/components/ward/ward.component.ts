import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ReplaySubject, takeUntil } from 'rxjs';
import { WardDtlComponent } from './ward-detail/ward-detail.component';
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
import { CtgInfWardService } from '@/services/ctg-inf-ward.service';
import { CtgInfWardModel } from '@/interfaces/ctg-inf-ward.interface';

@Component({
  selector: 'app-ward',
  templateUrl: './ward.component.html',
  styleUrls: ['./ward.component.scss'],
  imports: [TitleFlexComponent, TbBeComponent, BtnComponent],
})
export class WardComponent implements OnInit, OnDestroy {
  private readonly dialog = inject(MatDialog);
  private readonly ctgInfWardService = inject(CtgInfWardService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);

  title = 'Phường Xã';
  subTitle = 'Danh sách Phường Xã';
  currentPage = 0;
  totalItems = 0;
  isLoading = true;
  pageIndex = 0;
  pageSize = 10;
  searchTerm = '';
  totalElements = 0;
  ctgInfWard: CtgInfWardModel[] = [];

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

  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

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
      next: (res: any) => {
        this.ctgInfWard = res.data.content;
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

  onAdd() {
    this.openModal(null, Action.ADD);
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchTerm = dataSearch.searchTerm ?? '';
    this.getData();
  }

  // resetPage() {
  //   (this.currentPage = 0), (this.pageSize = 10);
  // }

  filter = '';

  downloadExcel(event: boolean) {
    if (event) {
      const fileName = 'danh sách Tỉnh thành';

      this.ctgInfWardService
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

  openConfirmDelete(row: CtgInfWardModel) {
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
    const dialogRef = this.dialog.open(WardDtlComponent, {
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
