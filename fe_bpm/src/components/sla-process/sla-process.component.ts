import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';

import { MatDialog } from '@angular/material/dialog';
import { ReplaySubject, takeUntil } from 'rxjs';
import { FormGroup } from '@angular/forms';
import { SlaProcessDetailComponent } from './sla-process-detail/sla-process-detail.component';
import {
  Action,
  ActionTbbeConfig,
  BtnComponent,
  ColumnsTbbeConfig,
  ConfirmDialogComponent,
  MODAL_SIZE,
  SearchChangedEvent,
  SearchFilter,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { ComCfgSla } from '@/interfaces/ComCfgSla.interface';
import { ComcfgSlaProcessService } from '@/services/comcfg-sla-process.service';
import { ComCfgSlaTaskService } from '@/services/com-cfg-sla-task.service';

@Component({
  selector: 'lib-sla-process',
  templateUrl: './sla-process.component.html',
  imports: [TbBeComponent, TitleFlexComponent, BtnComponent],
})
export class SlaProcessComponent implements OnInit, OnDestroy {
  formSearch!: FormGroup;
  title: string = 'Quản lý cấu hình SLA';
  subtitle: string = 'Danh sách cấu hình SLA';
  pageSize: number = 10;
  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = false;
  isPageChange!: boolean;
  readonly pageSizes = [5, 10, 25, 100];
  columns: ColumnsTbbeConfig[] = [
    { key: 'orgName', label: 'Tên tổ chức' },
    { key: 'processTypeName', label: 'Quy trình nghiệp vụ', width: '125px' },
    { key: 'slaTypeFormat', label: 'Kiểu SLA' },
    { key: 'slaWarningTypeFormat', label: 'Loại cảnh báo' },
    {
      key: 'slaMaxDurationFormat',
      label: 'Thời gian tính SLA',
      width: '120px',
    },
    { key: 'isActiveFormat', label: 'Trạng thái' },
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

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: ComCfgSla) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: ComCfgSla) => this.openConfirmDelete(row),
    },
  ];

  comCfgSlas!: ComCfgSla[];
  comCfgSla!: ComCfgSla;
  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  searchFilter: SearchFilter = {
    filter: '',
    pageable: {
      page: 0,
      size: 10,
    },
  };
  check: boolean = true;

  private readonly md = inject(MatDialog);
  private readonly comSlaProcessService = inject(ComcfgSlaProcessService);
  private readonly comSlaTaskService = inject(ComCfgSlaTaskService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ts = inject(ToastService);

  ngOnInit(): void {
    this.onSearchAll();
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    const searchFilter = {
      filter: dataSearch.searchTerm,
      pageable: {
        page: dataSearch.paginator.pageIndex,
        size: dataSearch.paginator.pageSize,
      },
    };
    this.comSlaProcessService
      .findAll(searchFilter)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.comCfgSlas = res.data.content;
          this.totalItems = res.data.totalElements;
          this.changeFormat(this.comCfgSlas);
          this.isPageChange = false;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  onAdd() {
    this.openModal();
  }
  onView(row: ComCfgSla) {
    this.openModal(row, Action.VIEW);
  }
  onSearchAll() {
    this.isLoading = true;
    this.searchFilter.pageable.page = this.currentPage;
    this.searchFilter.pageable.size = this.pageSize;

    this.comSlaProcessService
      .getAll(this.searchFilter.pageable)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.comCfgSlas = res.data.content;
          this.totalItems = res.data.totalElements;
          this.changeFormat(this.comCfgSlas);
          this.isPageChange = true;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  key!: string;

  changeFormat(data: ComCfgSla[]): ComCfgSla[] {
    for (const item of data) {
      if (item.isActive === 1) {
        item.isActiveFormat = 'Đang hoạt động';
      } else {
        item.isActiveFormat = 'Ngừng hoạt động';
      }
      if (item.slaWarningType === 'FIXED') {
        item.slaWarningTypeFormat = 'Cố định';
      } else {
        item.slaWarningTypeFormat = 'Phần trăm';
      }

      if (item.slaType === 'Auto') {
        item.slaTypeFormat = 'Tự động';
      } else {
        item.slaTypeFormat = 'Thủ công';
      }

      if (item.unit === 'CM033.001') {
        item.unitFormat = 'Cấp 1';
        item.slaMaxDurationFormat = item.slaMaxDuration + ' (giờ)';
      } else {
        item.unitFormat = 'Cấp 2';
        item.slaMaxDurationFormat = item.slaMaxDuration + ' (ngày)';
      }
    }
    return data;
  }

  downloadExcel(event: boolean) {
    if (event) {
      const keyword = this.formSearch?.value?.additionalSearch ?? '';
      const fileName = 'danh-sach-sla';

      this.comSlaProcessService.downloadExcel(keyword, fileName).subscribe({
        next: (res) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName + '.xlsx');
        },
        error: () => {
          this.ts.showError('Lỗi xuất file', 'Errors');
        },
      });
    }
  }

  openConfirmDelete(row: ComCfgSla) {
    const dialogRef = this.md.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.deleteProcess(row);
          this.deleteTask(row);
        }
      },
    });
  }
  deleteProcess(row: ComCfgSla) {
    this.comSlaProcessService
      .deleteProcessSla(row)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.onSearchAll();
          this.ts.showSuccess('Xóa thành công', 'Success');
        },
        error: () => {
          this.ts.showError('Xóa thất bại', 'Errors');
        },
      });
  }
  deleteTask(row: ComCfgSla) {
    this.comSlaTaskService
      .deleteTask(row)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.ts.showSuccess('xóa task thành công');
        },
        error: () => {
          this.ts.showError('xóa task thất bại');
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

  openModal(data?: ComCfgSla, action?: string) {
    const dialogRef = this.md.open(SlaProcessDetailComponent, {
      data: { data, action: action },
      ...MODAL_SIZE.EXTRA_LARGE,
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.onSearchAll();
        }
      },
    });
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
