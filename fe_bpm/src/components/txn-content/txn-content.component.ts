import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { finalize, ReplaySubject } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';

import {
  Action,
  ActionTbbeConfig,
  BtnComponent,
  ConfirmDialogComponent,
  MODAL_SIZE,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
  LayoutSidebarDynamicComponent,
  TbFeComponent,
  ColumnsTbfeConfig,
} from '@epas/core';

import { TxnContentFormComponent } from '@/components/txn-content/txn-content-form/txn-content-form.component';
import { ComCfgTxnContentService } from '@/services/com-cfg-txn-content.service';
import { ComCfgTxnContentDto } from '@/interfaces/com-cfg-txn-content.interface';
import { ComCfgBusModuleService } from '@/services/com-cfg-bus-module.service';
import { ComCfgBusModule } from '@/interfaces/com-cfg-bus.module';
import { MatCheckbox } from '@angular/material/checkbox';

@Component({
  selector: 'lib-txn-content',
  templateUrl: 'txn-content.component.html',
  standalone: true,
  imports: [
    TitleFlexComponent,
    BtnComponent,
    FormsModule,
    LayoutSidebarDynamicComponent,
    TbFeComponent,
    MatCheckbox,
  ],
})
export class TxnContentComponent implements OnInit, OnDestroy {
  private readonly dialog = inject(MatDialog);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly txnContentService = inject(ComCfgTxnContentService);
  private readonly busModuleService = inject(ComCfgBusModuleService);

  title = 'Cấu trúc diễn giải';
  subtitle = 'Danh sách cấu trúc diễn giải';
  readonly titleTree = 'Phân loại nghiệp vụ';

  dataTable: ComCfgTxnContentDto[] = [];
  totalItems = 0;
  pageSize = 10;
  currentPage = 0;
  pageIndex = 0;
  isLoading = true;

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

  columns: ColumnsTbfeConfig[] = [
    {
      key: 'contentCode',
      label: 'Mã cấu trúc',
    },
    {
      key: 'contentText',
      label: 'Tên cấu trúc',
      width: '200px',
    },
    {
      key: 'moduleName',
      label: 'Phân hệ nghiệp vụ',
      width: '200px',
    },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: ComCfgTxnContentDto) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: ComCfgTxnContentDto) => this.openConfirmDelete(row),
    },
  ];

  moduleCodes: string[] = [];
  allModules: ComCfgBusModule[] = [];
  txnContents: ComCfgTxnContentDto[] = [];

  private readonly destroyed$ = new ReplaySubject<false>(1);

  ngOnInit(): void {
    this.getTreeData();
  }

  getTreeData(): void {
    this.busModuleService.getAll().subscribe((data) => {
      this.allModules = data.map((item) => ({
        moduleCode: item.moduleCode,
        moduleName: item.moduleName,
      }));

      this.moduleCodes = data.map((m) => m.moduleCode);

      this.loadData();
    });
  }

  toggleModule(code: string, checked: boolean): void {
    if (checked) {
      if (!this.moduleCodes.includes(code)) {
        this.moduleCodes.push(code);
      }
    } else {
      this.moduleCodes = this.moduleCodes.filter(c => c !== code);
    }

    this.filterData();
  }

  filterData() {
    const filteredData = this.moduleCodes?.length
      ? this.txnContents.filter((item: any) => this.moduleCodes.includes(item.moduleCode))
      : [];
    this.dataTable = filteredData;
    this.totalItems = filteredData.length;
  }

  loadData(): void {
    this.isLoading = true;
    this.txnContentService
      .getAll()
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        }),
      )
      .subscribe({
        next: (res: any) => {
          const page = res?.data ?? [];
          this.txnContents = page;

          const filteredData = this.moduleCodes?.length
            ? page.filter((item: any) => this.moduleCodes.includes(item.moduleCode))
            : [];

          this.dataTable = filteredData;
          this.totalItems = filteredData.length;
          this.pageIndex = res?.data?.number ?? 0;
          this.pageSize = res?.data?.size ?? 10;
        },
        error: () => {
          this.dataTable = [];
          this.totalItems = 0;
        },
      });
  }

  onAdd(): void {
    this.openModal(undefined, Action.ADD);
  }

  onRowDoubleClick(row: unknown): void {
    this.openModal(row, Action.VIEW);
  }

  openModal(data?: any, action?: string): void {
    const dialogRef = this.dialog.open(TxnContentFormComponent, {
      data: {
        action,
        data,
        moduleCodes: this.allModules,
        details: data?.details,
      },
      ...MODAL_SIZE.LARGE,
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res) this.loadData();
    });
  }

  openConfirmDelete(row: ComCfgTxnContentDto): void {
    const size = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: size.width,
      height: size.height,
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res) {
        this.delete(row.id);
      }
    });
  }

  delete(id: number): void {
    this.txnContentService.delete(id).subscribe({
      next: () => {
        this.toastService.showSuccess('Xóa thành công');
        this.loadData();
      },
      error: () => {
        this.toastService.showError('Xóa thất bại');
      },
    });
  }

  onExportExcel(): void {
    const exportData = this.dataTable.length > 0 ? this.dataTable : [];
    if (exportData.length == 0) return;
    this.txnContentService.exportExcel(exportData).subscribe({
      next: (res: any) => {
        const blob = new Blob([res.body], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });

        const contentDisposition = res.headers?.get('content-disposition');
        const fileName =
          contentDisposition?.split('filename=')[1]?.replaceAll('"', '') ||
          'Cau_truc_dien_giai.xlsx';

        const url = globalThis.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();

        globalThis.URL.revokeObjectURL(url);
      },
      error: () => {
        this.toastService.showError('Xuất Excel thất bại');
      },
    });
  }

  ngOnDestroy(): void {
    this.destroyed$.next(false);
    this.destroyed$.complete();
  }
}
