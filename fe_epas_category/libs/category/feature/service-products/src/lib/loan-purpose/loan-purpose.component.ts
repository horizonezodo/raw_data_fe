import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Action, SearchFilter, ToastService } from '@mfe/service-common';
import {
  CtgCfgLoanPurposeResponse,
  CtgCfgLoanPurposeService,
  ExportExcelDTO,
} from 'category-data-access';
import { MODAL_SIZE } from 'regex';
import { ReplaySubject } from 'rxjs';
import {
  ActionTbbeConfig,
  ColumnsTbbeConfig,
  SearchChangedEvent,
  TbbeConfig,
} from 'custom-tb-be';
import { LoanPurposeDetailComponent } from './loan-purpose-detail/loan-purpose-detail.component';
import { ConfirmDialogComponent } from 'confirm-dialog';

@Component({
  selector: 'lib-loan-purpose',
  templateUrl: './loan-purpose.component.html',
  styleUrls: ['./loan-purpose.component.scss'],
})
export class LoanPurposeComponent implements OnInit, OnDestroy {
  title: string = 'Mục đích vay vốn';
  subtitle: string = 'Danh sách mục đích vay vốn';
  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 0;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  isLoading = true;
  searchFilter = new SearchFilter();
  tabelData: CtgCfgLoanPurposeResponse[] = [];
  exportExcel: ExportExcelDTO;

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
    { key: 'purposeCode', label: 'Mã mục đích vay' },
    { key: 'purposeName', label: 'Tên mục đích vay' },
    {
      key: 'loanLimitMinFormat',
      label: 'Hạn mức tối thiểu',
      type: 'text',
      width: '120px',
    },
    { key: 'loanLimitMaxFormat', label: 'Hạn mức tối đa', type: 'text' },
    { key: 'riskLevel', label: 'Mức độ rủi ro' },
    { key: 'status', label: 'Trạng thái' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: CtgCfgLoanPurposeResponse) =>
        this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: CtgCfgLoanPurposeResponse) => this.openConfirmDelete(row),
    },
  ];

  constructor(
    private dialog: MatDialog,
    private loanPurposeService: CtgCfgLoanPurposeService,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService
  ) {}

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

    this.loanPurposeService.searchAll(params).subscribe({
      next: (res) => {
        this.tabelData = res.data.content;
        this.totalElements = res.data.totalElements;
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

  onAdd() {
    this.openModal(null, Action.ADD);
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchTerm = dataSearch.searchTerm;
    this.getData();
  }

  onView(row: CtgCfgLoanPurposeResponse) {
    this.openModal(row, Action.VIEW);
  }

  openModal(data?: any, action?: string) {
    const sizeModal = MODAL_SIZE.EXTRA_LARGE;
    const dialogRef = this.dialog.open(LoanPurposeDetailComponent, {
      data: { data, action: action },
      width: sizeModal.width,
      height: sizeModal.height,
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

  openConfirmDelete(row: CtgCfgLoanPurposeResponse) {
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

  deleteItem(id: number): void {
    this.loanPurposeService.delete(id).subscribe({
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
        fileName: 'Danh-sach-muc-dich-vay-von',
      };
      this.loanPurposeService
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
