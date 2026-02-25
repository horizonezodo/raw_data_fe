import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ReplaySubject, takeUntil } from 'rxjs';
import { AreaTypeDetailComponent } from './area-type-detail/area-type-detail.component';
import {
  Action,
  ActionTbbeConfig, BtnComponent,
  ColumnsTbbeConfig, ConfirmDialogComponent, MODAL_SIZE, SearchChangedEvent, TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService
} from '@epas/core';
import { CtgComAreaTypeModel } from '@/interfaces/ctg-com-area-type.interface';
import { CtgComAreaTypeService } from '@/services/ctg-com-area-type.service';
@Component({
  selector: 'lib-area-type',
  templateUrl: './area-type.component.html',
  styleUrls: ['./area-type.component.scss'],
  imports: [
    TitleFlexComponent,
    TbBeComponent,
    BtnComponent
  ]
})
export class AreaTypeComponent implements OnInit, OnDestroy {
  title: string = 'Thông tin loại khu vực';
  subTitle: string = 'Danh sách Loại khu vực';

  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;

  pageSizes = [5, 10, 25, 100];

  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 0;

  ctgComAreaTypes!: CtgComAreaTypeModel[];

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
    { key: 'areaTypeCode', label: 'Mã loại khu vực' },
    { key: 'areaTypeName', label: 'Tên loại khu vực' },
    { key: 'description', label: 'Mô tả' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: CtgComAreaTypeModel) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: CtgComAreaTypeModel) => this.openConfirmDelete(row),
    },
  ];

  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly dialog = inject(MatDialog);
  private readonly ctgComAreaTypeService = inject(CtgComAreaTypeService);

  getData() {
    this.isLoading = true;

    const params: any = {
      keyword: this.searchTerm,
      page: this.pageIndex,
      size: this.pageSize,
      sort: ',asc',
    };
    this.filter = this.searchTerm;

    this.ctgComAreaTypeService.search(params).subscribe({
      next: (res) => {
        this.ctgComAreaTypes = res.data.content;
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
    this.searchTerm = dataSearch.searchTerm ?? "";
    this.getData();
  }

  filter!: string;

  downloadExcel(event: boolean) {
    if (event) {
      const fileName = 'Danh sách loại khu vực';

      this.ctgComAreaTypeService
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
          error: () => {
            this.toastService.showError('Lỗi xuất file', 'Errors');
          },
        });
    }
  }

  private saveFile(blob: Blob, fileName: string) {
    const a = document.createElement('a');
    const url = URL.createObjectURL(blob);

    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();

    a.remove();
    URL.revokeObjectURL(url);
  }

  openConfirmDelete(row: CtgComAreaTypeModel) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.deleteData(row);
        }
      },
    });
  }

  deleteData(row: CtgComAreaTypeModel) {
    if (row.areaTypeCode) {
      this.ctgComAreaTypeService
        .delete(row.areaTypeCode)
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
    const dialogRef = this.dialog.open(AreaTypeDetailComponent, {
      ...MODAL_SIZE.LARGE,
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
