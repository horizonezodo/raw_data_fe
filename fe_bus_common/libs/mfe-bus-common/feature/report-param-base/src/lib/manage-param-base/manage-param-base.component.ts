import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Organization } from 'admin/data-access';
import { ReportParamBase, ReportParamBaseService } from 'data-access';
import { Action, ToastService } from '@mfe/service-common';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { MatDialog } from '@angular/material/dialog';
import { ReplaySubject, takeUntil } from 'rxjs';
import { ParamBaseDetailComponent } from '../param-base-detail/param-base-detail.component';
import {
  ActionTbfeConfig,
  ColumnsTbfeConfig,
  SearchChangedEvent,
  TbfeConfig,
} from 'tb-fe';
import { MODAL_SIZE } from 'regex';

@Component({
  selector: 'lib-manage-param-base',
  templateUrl: './manage-param-base.component.html',
  styleUrls: ['./manage-param-base.component.scss'],
})
export class ManageParamBaseComponent implements OnInit, OnDestroy {
  title = 'Thông tin giá trị tham số báo cáo';
  subTitle = 'Danh sách giá trị tham số báo cáo';
  pageSizes = [5, 10, 25, 100];
  dataTable: ReportParamBase[] = [];
  organizations: Organization[];
  pageSize: number = 10;
  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;
  keywordSearch = '';
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService,
    private reportParamBaseService: ReportParamBaseService
  ) {}
  ngOnInit(): void {
    this.getOrganizations();
  }

  tbConfig: TbfeConfig = {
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

  actions: ActionTbfeConfig[] = [
    {
      type: 'edit',
      onClick: (row: ReportParamBase) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: ReportParamBase) => this.openConfirmDelete(row),
    },
  ];

  columns: ColumnsTbfeConfig[] = [
    { key: 'paramBaseCode', label: 'Mã giá trị' },
    { key: 'paramBaseName', label: 'Tên giá trị' },
    { key: 'paramBaseType', label: 'Loại giá trị tham số' },
    { key: 'orgName', label: 'Chi nhánh' },
  ];

  openModal(data?: any, action?: string) {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(ParamBaseDetailComponent, {
      data: { data, action: action },
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.getData();
        }
      },
    });
  }

  openConfirmDelete(row: ReportParamBase) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteItem(row.id);
        }
      },
    });
  }

  downloadExcel(event: boolean) {
    if (event) {
      const labels: { key: string; value: string }[] = this.columns.map(
        (column) => ({
          key: column.key,
          value: column.label,
        })
      );
      const fileName = 'Result-export';
      this.reportParamBaseService
        .downloadExcel(this.keywordSearch, fileName, labels)
        .subscribe({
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

  deleteItem(id: number): void {
    this.reportParamBaseService.delete(id).subscribe({
      next: () => {
        this.getData();
        this.toastService.showSuccess('Xóa thành công', 'Success');
      },
      error: () => {
        this.toastService.showError('Xóa thất bại', 'Errors');
      },
    });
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

  ngOnDestroy() {
    this.reportParamBaseService.organizations = [];
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }

  getData() {
    this.isLoading = true;

    const params: any = {
      filter: this.keywordSearch,
      pageable: {
        page: this.currentPage,
        size: this.pageSize,
      },
    };

    this.reportParamBaseService
      .search(params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.dataTable = res;
          this.totalItems = res.length;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.toastService.showError(
            err.message || 'Lỗi tải dữ liệu',
            'Errors'
          );
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  getOrganizations() {
    this.reportParamBaseService
      .getAllOrganization()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (data) => {
          this.organizations = data;
          this.isLoading = false;
          this.cdr.detectChanges();
          this.getData();
        },
        error: (err) => {
          this.toastService.showError(
            err.message || 'Lỗi tải dữ liệu',
            'Errors'
          );
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.currentPage = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.keywordSearch = dataSearch.searchTerm;
    this.getData();
  }

  onView(row: ReportParamBase) {
    this.openModal(row, Action.VIEW);
  }
}
