import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Action, SearchFilter, ToastService } from '@mfe/service-common';
import { BaseReportInfo, ReportInfoSearch, ReportService } from 'data-access';
import { ReportDetailsComponent } from './report-details/report-details.component';
import { MODAL_SIZE } from 'regex';
import { ConfirmDialogComponent } from 'confirm-dialog';
import {
  ActionTbbeConfig,
  ColumnsTbbeConfig,
  SearchChangedEvent,
  TbbeConfig,
} from 'tb-be';

@Component({
  selector: 'lib-list-report',
  templateUrl: './list-report.component.html',
  styleUrls: ['./list-report.component.scss'],
})
export class ListReportComponent implements OnChanges {
  title: string = 'Thông tin danh sách báo cáo';
  subtitle: string = 'Danh sách báo cáo';
  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 0;

  dataTable: BaseReportInfo[];
  isLoading = true;

  searchFilter = new SearchFilter();
  @Input() menuTreeSelectionData: any;
  @Output() reloadMenu: EventEmitter<boolean> = new EventEmitter<boolean>();

  tbConfig: TbbeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    showHeader: true,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'reportCode', label: 'Mã báo cáo' },
    { key: 'reportCodeName', label: 'Tên báo cáo' },
    { key: 'reportGroupCode', label: 'Mã nhóm báo cáo', width: '120px' },
    { key: 'reportGroupName', label: 'Tên nhóm báo cáo', width: '120px' },
    {
      key: 'sortNumber',
      label: 'Thứ tự sắp xếp',
      width: '95px',
      type: 'number',
    },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: BaseReportInfo) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: BaseReportInfo) => this.openConfirmDelete(row),
    },
  ];

  constructor(
    private dialog: MatDialog,
    private reportService: ReportService,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes['menuTreeSelectionData'] &&
      !changes['menuTreeSelectionData'].isFirstChange()
    ) {
      this.pageIndex = 0;
      this.getData();
    }
  }

  private filter(): ReportInfoSearch {
    return {
      pageable: {
        page: this.pageIndex,
        size: this.pageSize,
      },
    };
  }

  getData() {
    this.isLoading = true;

    const params: any = {
      keyword: this.searchTerm,
      page: this.pageIndex,
      size: this.pageSize,
      sort: ',desc',
    };

    const body = this.menuTreeSelectionData;

    this.reportService.getAll(params, body).subscribe({
      next: (data) => {
        this.dataTable = data.content;
        if (
          !this.menuTreeSelectionData ||
          (typeof this.menuTreeSelectionData === 'object' &&
            Object.keys(this.menuTreeSelectionData).length === 0)
        ) {
          this.dataTable = [];
        }

        this.totalElements = data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Thất bại');
        console.log(err.message);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchTerm = dataSearch.searchTerm;
    this.getData();
  }

  openModal(data?: any, action?: string) {
    const sizeModal = MODAL_SIZE.EXTRA_LARGE;
    const dialogRef = this.dialog.open(ReportDetailsComponent, {
      data: { data, action: action },
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.pageIndex = 0;

          this.getData();
          this.reloadMenu.emit(true);
        }
      },
    });
  }

  onView(row: BaseReportInfo) {
    this.openModal(row, Action.VIEW);
  }

  onAdd() {
    this.openModal(null, Action.ADD);
  }

  openConfirmDelete(row: BaseReportInfo) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteItem(row.reportCode);
        }
      },
    });
  }

  deleteItem(templateCode: string): void {
    this.reportService.delete(templateCode).subscribe({
      next: () => {
        this.pageIndex = 0;
        this.pageSize = 10;
        this.getData();
        this.reloadMenu.emit(true);
        this.toastService.showSuccess('Xóa thành công!', 'Thành công');
      },
      error: () => {
        this.toastService.showError('Xóa thất bại!', 'Thất bại');
      },
    });
  }

  downloadExcel(event: boolean) {
    if (event) {
      const searchValue = this.filter();
      searchValue.label = this.columns.map((col) => ({
        key: col.key,
        value: col.label,
      }));

      const fileName = 'danh-sach-bao-cao';
      this.reportService.downloadExcel(searchValue, fileName).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: (e: any) => {
          console.error(e);
          this.toastService.showError('Lỗi tải file', 'Errors');
        },
      });
    }
  }

  private saveFile(blob: Blob, fileName: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }
}
