import {  IbmCfgDepIntRateRow } from '@/interfaces/ibm-cfg-dep-int-rate';
import { IbmCfgDepIntRateService } from '@/services/ibm-cfg-dep-int-rate.service';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import {
  Action,
  ActionTbfeConfig,
  BtnComponent,
  ColumnsTbfeConfig,
  ConfirmDialogComponent,
  ExportExcelRequest,
  MODAL_SIZE,
  TbFeComponent,
  TbfeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { finalize, ReplaySubject, takeUntil } from 'rxjs';
import { CfgDefIntRateDetailComponent } from './cfg-def-int-rate-detail/cfg-def-int-rate-detail.component';

@Component({
  selector: 'app-cfg-def-int-rate',
  imports: [TbFeComponent, BtnComponent, TitleFlexComponent],
  templateUrl: './cfg-def-int-rate.component.html',
  standalone: true,
})
export class CfgDefIntRateComponent implements OnInit, OnDestroy {
  isLoading = true;
  pageSize = 10;
  totalItems = 0;
  currentPage = 0;
  dataTable: IbmCfgDepIntRateRow[] = [];
  title: string = 'Thông tin lãi suất';
  subTitle: string = 'Danh sách lãi suất';

  tbConfig: TbfeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
  };

  columns: ColumnsTbfeConfig[] = [
    { key: 'interestRateCode', label: 'Mã lãi suất' },
    { key: 'interestRateName', label: 'Tên lãi suất' },
    { key: 'interestRateType', label: 'Loại lãi suất' },
    { key: 'currencyCode', label: 'Loại tiền tệ' },
    { key: 'statusName', label: 'Trạng thái' },
  ];

  actions: ActionTbfeConfig[] = [
    {
      type: 'edit',
      onClick: (row: IbmCfgDepIntRateRow) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: IbmCfgDepIntRateRow) => this.openConfirmDelete(row),
    },
  ];

  private readonly service = inject(IbmCfgDepIntRateService);
  private readonly ts = inject(ToastService);
  private readonly toastService = inject(ToastService);
  private readonly destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);
  private readonly dialog = inject(MatDialog);

  ngOnInit(): void {
    this.getData();
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }

  onAdd(): void {
    this.openModal(null, Action.ADD);
  }

  onView(row: any): void {
    this.openModal(row, Action.VIEW);
  }

  private confirmAndExecute(action: () => void): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe((confirmed: boolean) => {
        if (confirmed) {
          action();
        }
      });
  }

  openConfirmDelete(row: IbmCfgDepIntRateRow): void {
    this.confirmAndExecute(() => this.deleteItem(row.id));
  }

  private deleteItem(id: number): void {
    this.service
      .delete(id)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => this.handleDeleteSuccess(),
        error: () => {
          this.toastService.showError('Xoa lai suat that bai!');
        },
      });
  }

  private handleDeleteSuccess(): void {
    this.getData();
    this.toastService.showSuccess('Xoa thanh cong!', 'Thanh cong');
  }

  getData(): void {
    this.isLoading = true;

    this.service
      .getAll()
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => (this.isLoading = false)),
      )
      .subscribe({
        next: (res) => {
          this.dataTable = res.data.map((row) => ({
            ...row,
            statusName: row.isActive === 1 ? 'Hiệu lực' : 'Hết hiệu lực',
          }));
          this.totalItems = this.dataTable.length;
        },
        error: (err) => {
          this.ts.showError(err.error?.message ?? 'Lay du lieu that bai', 'ERROR');
        },
      });
  }

  downloadExcel(event: boolean): void {
    if (!event) {
      return;
    }

    const exportRequest: ExportExcelRequest = {
      labels: this.columns.map((col) => ({
        key: col.key,
        value: col.label,
      })),
    };

    const fileName = 'Danh sach lai suat';

    this.service.downloadExcel(exportRequest, fileName).subscribe({
      next: (res: any) => {
        const blob = res.body as Blob;
        this.saveFile(blob, `${fileName}.xlsx`);
      },
      error: () => {
        this.toastService.showError('Loi tai file', 'Loi');
      },
    });
  }

  private saveFile(blob: Blob, fileName: string): void {
    const url = globalThis.URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;

    document.body.appendChild(a);
    a.click();
    a.remove();

    globalThis.URL.revokeObjectURL(url);
  }

  openModal(data?: any, action?: string): void {
    const dialogRef = this.dialog.open(CfgDefIntRateDetailComponent, {
      data: { data, action },
      ...MODAL_SIZE.LARGE,
      autoFocus: false,
    });

    this.refreshOnDialogClose(dialogRef);
  }

  private refreshOnDialogClose(dialogRef: MatDialogRef<any>): void {
    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe((res) => {
        if (res) {
          this.getData();
        }
      });
  }
}
