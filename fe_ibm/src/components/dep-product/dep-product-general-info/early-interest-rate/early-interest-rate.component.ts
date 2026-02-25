import {InterestRate} from '@/interfaces/interest-rate.interface';
import {IbmCfgDepIntRateService} from '@/services/ibm-cfg-dep-int-rate.service';
import {Component, inject, OnInit} from '@angular/core';
import {MatDialog, MatDialogRef} from '@angular/material/dialog';

import {
  BtnComponent,
  ColumnsTbbeConfig,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';

@Component({
  selector: 'app-early-interest-rate',
  imports: [TitleFlexComponent, TbBeComponent, BtnComponent],
  templateUrl: './early-interest-rate.component.html',
  standalone: true,
})
export class EarlyInterestRateComponent implements OnInit {
  private readonly dialog = inject(MatDialog);
  private readonly ibmCfgDepIntRateService = inject(IbmCfgDepIntRateService);
  private readonly toastService = inject(ToastService);
  private readonly dialogRef = inject(MatDialogRef<EarlyInterestRateComponent>);


  title = 'Chọn mã lãi suất trước hạn';
  pageIndex = 0;
  pageSize = 10;
  searchTerm = '';
  totalElements = 0;

  isLoading = true;
  tableData: InterestRate[] = [];

  tbConfig: TbbeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: false,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
    showHeader: true,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'interestCode', label: 'Mã lãi suất' },
    { key: 'interestName', label: 'Tên lãi suất' },
  ];

  //constructor() {}

  ngOnInit(): void {
    this.getData();
  }

  getData(): void {
    this.isLoading = false;

    this.ibmCfgDepIntRateService
      .getAll()
      .subscribe({
        next: (res) => {
          this.tableData = res.data.map((item: any) => ({
            interestCode: item.interestRateCode,
            interestName: item.interestRateName,
          }));
          this.totalElements = this.tableData.length;
        },
        error: (err) => {
          this.toastService.showError(err.error?.message ?? 'Lay du lieu that bai', 'ERROR');
        },
      });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchTerm = dataSearch.searchTerm ?? '';
    this.getData();
  }

  onPick(row: InterestRate) {
    this.closeModal(row);
  }

  closeModal(result?: any): void {
    this.dialogRef.close(result);
  }
}
