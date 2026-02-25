import { HrmCfgOrgUnitSearch } from '@/interfaces/org-unit.interface';
import { HrmCfgOrgUnitService } from '@/services/org-unit.service';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import {
  Action, ActionTbfeConfig,
  BtnComponent,
  ColumnsTbfeConfig,
  ConfirmDialogComponent, ExportExcelRequest,
  MODAL_SIZE,
  TbFeComponent,
  TbfeConfig, TitleFlexComponent,
  ToastService
} from '@epas/core';
import { OrgUnitDetailComponent } from './org-unit-detail/org-unit-detail.component';
import { finalize, ReplaySubject, takeUntil } from 'rxjs';
@Component({
  selector: 'app-org-unit',
  imports: [TbFeComponent, BtnComponent, TitleFlexComponent],
  templateUrl: './org-unit.component.html',
  standalone: true,
})
export class OrgUnitComponent implements OnInit, OnDestroy {
  isLoading = true;
  pageSize = 10;
  totalItems = 0;
  currentPage = 0;
  dataTable: HrmCfgOrgUnitSearch[] = [];
  title: string = 'Thông tin phòng ban';
  subTitle: string = 'Danh sách phòng ban';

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
    { key: 'orgUnitCode', label: 'Mã phòng ban' },
    { key: 'orgUnitName', label: 'Tên phòng ban' },
    { key: 'parentCode', label: 'Mã cấp cha' },
    { key: 'orgLevelCode', label: 'Cấp bậc tổ chức' },
    { key: 'unitTypeCode', label: 'Loại đơn vị' },
  ];

  actions: ActionTbfeConfig[] = [
    {
      type: 'edit',
      onClick: (row: HrmCfgOrgUnitSearch) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: HrmCfgOrgUnitSearch) => this.openConfirmDelete(row),
    },
  ];

  private readonly service = inject(HrmCfgOrgUnitService);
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


  openConfirmDelete(row: HrmCfgOrgUnitSearch): void {
    this.confirmAndExecute(() => this.deleteItem(row.id));
  }

  private deleteItem(id: number): void {
    this.service
      .delete(id)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => this.handleDeleteSuccess(),
        error: () => {
          this.toastService.showError('Xóa phòng ban thất bại!');
        },
      });
  }

  private handleDeleteSuccess(): void {
    this.getData();
    this.toastService.showSuccess('Xóa thành công!', 'Thành công');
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
          this.dataTable = res.data;
          this.totalItems = this.dataTable.length;
        },
        error: (err) => {
          this.ts.showError(err.error.message, 'ERROR');
        },
      });
  }


  onAdd(): void {
    this.openModal(null, Action.ADD);
  }

  onView(row: any): void {
    this.openModal(row, Action.VIEW);
  }

  openModal(data?: any, action?: string): void {
    const dialogRef = this.dialog.open(OrgUnitDetailComponent, {
      data: { data, action },
      ...MODAL_SIZE.LARGE,
      autoFocus: false,
    });

    this.refreshOnDialogClose(dialogRef);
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

    const fileName = 'Danh sach phong ban';

    this.service.downloadExcel(exportRequest, fileName).subscribe({
      next: (res: any) => {
        const blob = res.body as Blob;
        this.saveFile(blob, `${fileName}.xlsx`);
      },
      error: () => {
        this.toastService.showError('Lỗi tải file', 'Lỗi');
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
}
