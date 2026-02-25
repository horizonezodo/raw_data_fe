import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { ReplaySubject } from 'rxjs';

import { LoanPurposeDetailComponent } from './loan-purpose-detail/loan-purpose-detail.component';
import {
  Action,
  ActionTbbeConfig, BtnComponent,
  ColumnsTbbeConfig, ConfirmDialogComponent, MODAL_SIZE,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig, TitleFlexComponent,
  ToastService
} from '@epas/core';
import { CtgCfgLoanPurposeResponse } from '@/interfaces/ctg-cfg-loan-purpose.interface';
import { ExportExcelDTO } from '@/interfaces/ExportExcel.interface';
import { CtgCfgLoanPurposeService } from '@/services/ctg-cfg-loan-purpose.service';

@Component({
  selector: 'lib-loan-purpose',
  templateUrl: './loan-purpose.component.html',
  styleUrls: ['./loan-purpose.component.scss'],
  imports: [TitleFlexComponent, BtnComponent, TbBeComponent],
})
export class LoanPurposeComponent implements OnInit, OnDestroy {
  title: string = 'Mục đích vay vốn';
  subtitle: string = 'Danh sách mục đích vay vốn';
  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 0;
  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  isLoading = true;
  tabelData: CtgCfgLoanPurposeResponse[] = [];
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
      onClick: (row: CtgCfgLoanPurposeResponse) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: CtgCfgLoanPurposeResponse) => this.openConfirmDelete(row),
    },
  ];

  private readonly loanPurposeService = inject(CtgCfgLoanPurposeService);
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
    this.searchTerm = dataSearch.searchTerm ?? "";
    this.getData();
  }

  onView(row: CtgCfgLoanPurposeResponse) {
    this.openModal(row, Action.VIEW);
  }

  openModal(data?: any, action?: string) {
    const dialogRef = this.dialog.open(LoanPurposeDetailComponent, {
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

  openConfirmDelete(row: CtgCfgLoanPurposeResponse) {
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
      this.loanPurposeService.downloadExcel(this.searchTerm, this.exportExcel.labels).subscribe({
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
