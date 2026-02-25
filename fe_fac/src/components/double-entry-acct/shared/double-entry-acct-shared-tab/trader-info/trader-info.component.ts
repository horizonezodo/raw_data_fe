import { CrmInfCustService } from '@/services/crm-inf-cust.service';
import { HrmInfEmployeeService } from '@/services/hrm-inf-employee.service';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import {
  TbBeComponent,
  ColumnsTbbeConfig,
  TbbeConfig,
  ToastService,
  SearchChangedEvent,
  BtnComponent,
} from '@epas/core';
import { ReplaySubject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-trader-info',
  imports: [TbBeComponent, BtnComponent],
  templateUrl: './trader-info.component.html',
})

export class TraderInfoComponent implements OnInit {
  title = 'Chọn người giao dịch';
  dataTable!: any[];
  pageSize = 10;
  currentPage = 0;
  totalItems = 0;
  isLoading = true;
  keywordSearch = '';
  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  private readonly dialog = inject(MatDialog);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly crmInfCustService = inject(CrmInfCustService);
  private readonly hrmInfEmployeeService = inject(HrmInfEmployeeService);
  private readonly dialogRef = inject(MatDialogRef<TraderInfoComponent>);
  public readonly data = inject(MAT_DIALOG_DATA);

  ngOnInit(): void {
    this.getData();
  }

  tbConfig: TbbeConfig = {
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'code', label: 'Mã người giao dịch', width: '150px' },
    { key: 'name', label: 'Tên người giao dịch', width: '150px' },
    { key: 'identificationId', label: 'Số CCCD', width: '150px' },
    { key: 'address', label: 'Địa chỉ', width: '150px' },
  ];

  getData() {
    this.isLoading = true;

    const params: any = {
      keyword: this.keywordSearch,
      page: this.currentPage,
      size: this.pageSize,
    };

    if (this.data.objectTypeCode === 'CUST') {
      this.crmInfCustService
        .getAll(params)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: (res) => {
            this.dataTable = res.data.content;
            this.totalItems = res.data.totalElements;
            this.isLoading = false;
            this.cdr.detectChanges();
          },
          error: (err) => {
            this.toastService.showError(err.message || 'Lỗi tải dữ liệu', 'Errors');
            this.isLoading = false;
            this.cdr.detectChanges();
          },
        });
    } else if (this.data.objectTypeCode === 'EMPL') {

      this.hrmInfEmployeeService
        .getAll(params)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: (res) => {
            this.dataTable = res.data.content;
            this.totalItems = res.data.totalElements;
            this.isLoading = false;
            this.cdr.detectChanges();
          },
          error: (err) => {
            this.toastService.showError(err.message || 'Lỗi tải dữ liệu', 'Errors');
            this.isLoading = false;
            this.cdr.detectChanges();
          },
        });
    }
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.currentPage = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.keywordSearch = dataSearch.searchTerm ?? this.keywordSearch;
    this.getData();
  }

  rowDoubleClick(data: any) {
    this.dialogRef.close(data);
  }
}
