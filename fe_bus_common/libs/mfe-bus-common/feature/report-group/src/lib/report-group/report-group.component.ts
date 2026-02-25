import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Action, SearchFilter, ToastService } from '@mfe/service-common';
import { ComCfgReportGroupModel, ReportGroupService } from 'data-access';
import { ReplaySubject, takeUntil } from 'rxjs';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { MODAL_SIZE } from 'regex';
import { ReportDetailComponent } from '../report-detail/report-detail.component';
import {
  ActionTbbeConfig,
  ColumnsTbbeConfig,
  SearchChangedEvent,
  TbbeConfig,
} from 'tb-be';

@Component({
  selector: 'lib-mfe-report-group',
  templateUrl: './report-group.component.html',
  styleUrls: ['./report-group.component.css'],
})
export class ReportGroupComponent implements OnInit, OnDestroy {
  title: string = 'Thông tin danh sách nhóm báo cáo';
  subTitle: string = 'Danh sách nhóm báo cáo';

  pageSize: number = 10;
  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;
  keywordSearch = '';
  searchFilter = new SearchFilter();
  readonly pageSizes = [5, 10, 25, 100];

  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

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

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: ComCfgReportGroupModel) =>
        this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: ComCfgReportGroupModel) => this.openConfirmDelete(row),
    },
  ];

  columns: ColumnsTbbeConfig[] = [
    { key: 'reportGroupCode', label: 'Mã nhóm báo cáo', width: '120px' },
    { key: 'reportGroupName', label: 'Tên nhóm báo cáo', width: '120px' },
    { key: 'nameEng', label: 'Tên tiếng anh' },
    {
      key: 'sortNumber',
      label: 'Thứ tự sắp xếp',
      type: 'number',
      width: '95px',
    },
  ];
  constructor(
    private dialog: MatDialog,
    private reportGroupService: ReportGroupService,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.getAll();
  }

  comCfgReportGroup: ComCfgReportGroupModel[] = [];
  searchTerm: string;

  getAll() {
    const params: any = {
      page: this.currentPage,
      size: this.pageSize,
      sort: 'modifiedDate,desc',
    };

    this.reportGroupService
      .getAll(params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.comCfgReportGroup = res.data.content;
          this.totalItems = res.data.totalElements;

          this.isPageChange = true;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  isNewSearch: string;
  findReportGroup(keyword: string) {
    this.searchFilter.filter = keyword;

    this.searchFilter.pageable = {
      page: this.currentPage,
      size: this.pageSize,
    };

    this.reportGroupService
      .find(this.searchFilter)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.comCfgReportGroup = res.data.content;
          this.totalItems = res.data.totalElements;
          this.isPageChange = false;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  comCfgReport: ComCfgReportGroupModel = new ComCfgReportGroupModel();
  key: string;
  downloadExcel(event: boolean) {
    if (event) {
      this.searchFilter.filter = this.key;

      const fileName = 'Danh sách nhóm báo cáo';
      this.comCfgReport.labels = this.columns.map((col) => ({
        key: col.key,
        value: col.label,
      }));

      this.comCfgReport = {
        ...this.comCfgReport,
        searchFilter: this.searchFilter,
      };

      this.reportGroupService
        .downloadExcel(this.comCfgReport, fileName)
        .subscribe({
          next: (res) => {
            console.log(res.data);
            const blob = res.body as Blob;
            this.saveFile(blob, fileName.concat('.xlsx'));
          },
          error: (e) => {
            console.error(e);
            this.toastService.showError('Lỗi xuất file', 'Errors');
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

  openConfirmDelete(row: ComCfgReportGroupModel) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.delete(row.reportGroupCode);
        }
      },
    });
  }
  delete(reportGroupCode?: string) {
    this.reportGroupService
      .delete(reportGroupCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          this.cdr.detectChanges();
          this.toastService.showSuccess('xóa thành công', 'Thành công');
          this.getAll();
        },
        error: () => {
          this.toastService.showError('Không thể xóa', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }
  openModal(data?: ComCfgReportGroupModel, action?: string) {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(ReportDetailComponent, {
      data: { data, action: action },
      width: sizeModal.width,
      height: sizeModal.height,
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.currentPage = 0;
          this.getAll();
        }
      },
    });
  }

  isPageChange: boolean;
  onPageChange(event: any) {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    if (this.isPageChange) {
      this.getAll();
    } else {
      this.findReportGroup(this.key);
    }
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.currentPage = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.keywordSearch = dataSearch.searchTerm;
    this.findReportGroup(this.keywordSearch);
  }
}
