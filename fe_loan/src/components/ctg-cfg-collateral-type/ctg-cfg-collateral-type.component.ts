import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CollateralTypeDetailComponent } from './collateral-type-detail/collateral-type-detail.component';
import { ReplaySubject } from 'rxjs';
import {
  Action,
  ActionTbbeConfig, BtnComponent,
  ColumnsTbbeConfig, ConfirmDialogComponent, MODAL_SIZE,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig, TitleFlexComponent,
  ToastService
} from '@epas/core';
import { CtgCfgCollateralTypeResponse } from '@/interfaces/ctg-cfg-collateral-type.interface';
import { ExportExcelDTO } from '@/interfaces/ExportExcel.interface';
import { CtgCfgCollateralTypeService } from '@/services/ctg-cfg-collateral-type.service';

@Component({
  selector: 'lib-ctg-cfg-collateral-type',
  templateUrl: './ctg-cfg-collateral-type.component.html',
  styleUrls: ['./ctg-cfg-collateral-type.component.scss'],
  imports: [TitleFlexComponent, BtnComponent, TbBeComponent],
})
export class CtgCfgCollateralTypeComponent implements OnInit, OnDestroy {
  title: string = 'Sản phẩm dịch vụ';
  subtitle: string = 'Danh sách loại tài sản bảo đảm';
  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 0;
  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  isLoading = true;
  tabelData: CtgCfgCollateralTypeResponse[] = [];
  exportExcel!: ExportExcelDTO;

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

  columns: ColumnsTbbeConfig[] = [
    { key: 'collateralTypeCode', label: 'Mã loại tài sản' },
    { key: 'collateralTypeName', label: 'Tên loại tài sản' },
    { key: 'deductionRatioFormat', label: 'Tỷ lệ khấu trừ (%)', type: 'text' },
    {
      key: 'guaranteeRatioFormat',
      label: 'Tỷ lệ bảo đảm (%)',
      type: 'text',
      width: '120px',
    },
    {
      key: 'riskCoefficientFormat',
      label: 'Hệ số rủi ro',
      type: 'text',
      width: '80px',
    },
    { key: 'status', label: 'Trạng thái', width: '80px' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: CtgCfgCollateralTypeResponse) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: CtgCfgCollateralTypeResponse) => this.openConfirmDelete(row),
    },
  ];

  private readonly ctgcfgCollateralService = inject(CtgCfgCollateralTypeService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly dialog = inject(MatDialog);

  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.isLoading = true;

    const params = {
      filter: this.searchTerm,
      page: this.pageIndex,
      size: this.pageSize,
      sort: 'modifiedDate,desc',
    };

    this.ctgcfgCollateralService.searchAll(params).subscribe({
      next: (res) => {
        this.tabelData = res.data.content;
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
    this.searchTerm = dataSearch.searchTerm ?? "";
    this.getData();
  }

  onView(row: CtgCfgCollateralTypeResponse) {
    this.openModal(row, Action.VIEW);
  }

  openModal(data?: any, action?: string) {
    const dialogRef = this.dialog.open(CollateralTypeDetailComponent, {
      data: { data, action: action },
      ...MODAL_SIZE.EXTRA_LARGE,
      autoFocus: false,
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

  openConfirmDelete(row: CtgCfgCollateralTypeResponse) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteItem(row.id);
        }
      },
    });
  }

  deleteItem(id: number): void {
    this.ctgcfgCollateralService.delete(id).subscribe({
      next: () => {
        this.pageIndex = 0;
        this.pageSize = 10;

        this.getData();
        this.toastService.showSuccess('Xóa thành công!', 'Thành công');
      },
      error: () => {
        this.toastService.showError('Xóa thất bại!', 'Thất bại');
      },
    });
  }

  downloadExcel(event: boolean) {
    if (event) {
      this.exportExcel = {
        labels: this.columns.map((col) => col.label),
        fileName: 'Loai_tai_san_bao_dam',
      };
      this.ctgcfgCollateralService
        .downloadExcel(this.searchTerm, this.exportExcel.labels)
        .subscribe({
          next: (res: any) => {
            const blob = res.body as Blob;
            this.saveFile(blob, this.exportExcel.fileName.concat('.xlsx'));
          },
          error: (e: any) => {
            console.error(e);
            this.toastService.showError('Lỗi tải file', 'Errors');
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
}
