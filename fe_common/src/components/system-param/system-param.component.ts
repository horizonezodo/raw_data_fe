import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { SystemParamDetailsComponent } from './system-param-details/system-param-details.component';
import {
  Action,
  ActionTbfeConfig,
  BtnComponent,
  ColumnsTbfeConfig,
  ConfirmDialogComponent,
  LabelExcelDto,
  MODAL_SIZE,
  ResponseData,
  SearchChangedEvent,
  TbFeComponent,
  TbfeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { SystemParamResponse } from '@/interfaces/system-param.interface';
import { SystemParamService } from '@/services/system-param.service';

@Component({
  selector: 'app-system-param',
  imports: [BtnComponent, TbFeComponent, TitleFlexComponent],
  templateUrl: './system-param.component.html',
  styleUrl: './system-param.component.scss',
})
export class SystemParamComponent implements OnInit {
  readonly title = 'Thông tin tham số';
  readonly subtitle = 'Danh sách tham số hệ thống';
  pageSizes = [5, 10, 25, 100];

  isLoading = false;
  pageSize = 10;
  totalItems = 0;
  currentPage = 0;
  dataTable: SystemParamResponse[] = [];
  searchFilter = '';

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
    showHeader: true,
  };

  columns: ColumnsTbfeConfig[] = [
    { key: 'paramCode', label: 'Mã tham số' },
    { key: 'paramName', label: 'Tên tham số' },
    { key: 'paramValue', label: 'Giá trị' },
    { key: 'valueDescription', label: 'Mô tả', tooltip: true },
    { key: 'orgName', label: 'Chi nhánh' },
  ];

  actions: ActionTbfeConfig[] = [
    {
      type: 'edit',
      onClick: (row: SystemParamResponse) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: SystemParamResponse) => this.openConfirmDelete(row),
    },
  ];

  private readonly md = inject(MatDialog);
  private readonly systemParamService = inject(SystemParamService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  ngOnInit(): void {
    this.loadData();
  }

  openModal(data?: SystemParamResponse, action?: string): void {
    const dialogRef = this.md.open(SystemParamDetailsComponent, {
      data: { data, action },
      ...MODAL_SIZE.LARGE,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.onResetPaginator();
        this.loadData();
      }
    });
  }

  openConfirmDelete(row: SystemParamResponse) {
    const dialogRef = this.md.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res && row.id) {
          this.onDeleteItem(row.id);
        }
      },
    });
  }

  onSearchAll(event: string) {
    this.searchFilter = event;
    this.onResetPaginator();
    this.loadData();
  }

  onResetPaginator(): void {
    this.currentPage = 0;
    this.pageSize = 10;
  }

  downloadExcel(event: boolean) {
    if (event) {
      const fileName = 'Danh_sach_tham_so_he_thong';
      const labels: LabelExcelDto[] = this.columns.map((item) => ({
        key: item.key,
        value: item.label,
      }));
      this.systemParamService.downloadExcel(this.searchFilter, labels).subscribe({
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

  loadData() {
    const searchFilter = {
      filter: this.searchFilter,
      pageable: {
        page: this.currentPage,
        size: this.pageSize,
      },
    };
    this.systemParamService.searchSystemParams(searchFilter).subscribe({
      next: (res: any) => {
        this.totalItems = res.data.length;
        this.dataTable = res.data;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.toastService.showError('Lỗi tải danh sách tham số hệ thống', 'Errors');
        this.isLoading = false;
        this.dataTable = [];
        this.cdr.detectChanges();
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

  onRowDoubleClick(row: any): void {
    this.openModal(row, Action.VIEW);
  }

  onViewAll(): void {
    this.isLoading = true;

    const params = {
      filter: this.searchFilter,
      pageable: {
        page: this.currentPage,
        size: this.totalItems || 9999,
      },
    };
    this.systemParamService.searchSystemParams(params).subscribe({
      next: (res: ResponseData<SystemParamResponse[]>) => {
        this.totalItems = res.data.length;
        this.dataTable = res.data;
        if (!this.pageSizes.includes(this.totalItems)) {
          this.pageSizes = [...this.pageSizes, this.totalItems].sort((a, b) => a - b);
        }
        this.pageSize = this.totalItems;
        this.currentPage = 0;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.toastService.showError('Lỗi tải danh sách tham số hệ thống', 'Errors');
        this.isLoading = false;
        this.dataTable = [];
        this.cdr.detectChanges();
      },
    });
  }

  onDeleteItem(id: number): void {
    this.systemParamService.delete(id).subscribe({
      next: () => {
        this.loadData();
        this.toastService.showSuccess('Xóa thành công', 'Success');
      },
      error: () => {
        this.toastService.showError('Xóa thất bại', 'Errors');
      },
    });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.currentPage = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchFilter = dataSearch.searchTerm;
    this.loadData();
  }
}
