import { MatDialog } from '@angular/material/dialog';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';

import {
  Action,
  ActionTbbeConfig,
  BtnComponent,
  ColumnsTbbeConfig,
  ConfirmDialogComponent,
  ExportExcelRequest,
  MODAL_SIZE,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { CreditService } from '@/services/credit.service';
import { CreditDetailComponent } from './credit-detail/credit-detail.component';
import { CreditModel } from '@/interfaces/credit.interface';

@Component({
  selector: 'app-credit',
  templateUrl: './credit.component.html',
  styleUrls: ['./credit.component.scss'],
  imports: [TitleFlexComponent, TbBeComponent, BtnComponent],
  standalone: true,
})
export class CreditComponent implements OnInit {
  private readonly dialog = inject(MatDialog);
  private readonly ctgInfCreditInstService = inject(CreditService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);

  title = 'Tổ chức tín dụng';
  subTitle = 'Danh sách tổ chức tín dụng';
  pageIndex = 0;
  pageSize = 10;
  searchTerm = '';
  totalElements = 0;

  isLoading = true;
  tableData: CreditModel[] = [];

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
    { key: 'creditInstCode', label: 'Mã tổ chức' },
    { key: 'creditInstName', label: 'Tên tổ chức' },
    { key: 'address', label: 'Địa chỉ' },
    { key: 'status', label: 'Trạng thái' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: CreditModel) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: CreditModel) => this.openConfirmDelete(row),
    },
  ];

  // constructor() {}

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.isLoading = true;

    const pageable = {
      page: this.pageIndex,
      size: this.pageSize,
    };

    this.ctgInfCreditInstService.search(this.searchTerm, pageable).subscribe({
      next: (res: any) => {
        this.tableData = res.data.content;
        this.totalElements = res.data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.showError('Tải danh sách tổ chức tín dụng thất bại!');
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
    this.searchTerm = dataSearch.searchTerm ?? '';
    this.getData();
  }

  onView(row: CreditModel) {
    this.openModal(row, Action.VIEW);
  }

  openModal(data?: any, action?: string) {
    const dialogRef = this.dialog.open(CreditDetailComponent, {
      data: { data, action: action },
      ...MODAL_SIZE.LARGE,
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

  openConfirmDelete(row: CreditModel) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteItem(row.creditInstCode);
        }
      },
    });
  }

  deleteItem(templateCode: string): void {
    this.ctgInfCreditInstService.delete(templateCode).subscribe({
      next: () => {
        this.pageIndex = 0;
        this.pageSize = 10;
        this.getData();
        this.toastService.showSuccess('Xóa thành công!', 'Thành công');
      },
      error: () => {
        this.toastService.showError('Xóa tổ chức tín dụng thất bại!');
      },
    });
  }

  downloadExcel(event: boolean) {
    if (event) {
      const exportRequest: ExportExcelRequest = {
        labels: this.columns.map((col) => ({
          key: col.key,
          value: col.label,
        })),
      };

      for (const item of exportRequest.labels) {
        if (item.key === 'enabledText') {
          item.key = 'enabled';
        }
      }
      const fileName = 'danh-sach-chuc-vu';
      this.ctgInfCreditInstService.export(exportRequest, fileName).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: () => {
          this.toastService.showError('Tải file excel thất bại!');
        },
      });
    }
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
}
