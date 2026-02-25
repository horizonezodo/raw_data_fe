import { Component, inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ColumnsTbbeConfig, SearchChangedEvent, ToastService } from '@epas/core';
import { InterestProcessService } from '@/services/interest-process.service';
import { BaseSelectDialogComponent } from '../base-select-dialog.component';

export interface InterestRateOption {
  interestRateCode?: string;
  interestRateName?: string;
}

@Component({
  selector: 'app-select-interest-rate',
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    BaseSelectDialogComponent
  ],
  templateUrl: './select-interest-rate.component.html',
})
export class SelectInterestRateComponent implements OnInit {
  private readonly dialogRef = inject(MatDialogRef<SelectInterestRateComponent>);
  private readonly interestProcessService = inject(InterestProcessService);
  private readonly ts = inject(ToastService);
  public data = inject(MAT_DIALOG_DATA);

  keyword = '';
  pageIndex = 0;
  pageSize = 10;
  totalItems = 0;
  tableData: InterestRateOption[] = [];
  isLoading = false;
  selectedRow?: InterestRateOption;

  headerText = 'Chọn mã lãi suất';
  columns: ColumnsTbbeConfig[] = [
    { key: 'interestRateCode', label: 'Mã lãi suất' },
    { key: 'interestRateName', label: 'Tên lãi suất' },
  ];

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.isLoading = true;
    this.interestProcessService.getInterestRateList().subscribe({
      next: (response) => {
        if (response?.data) {
          this.tableData = response.data;
          this.totalItems = this.tableData.length;
        } else {
          this.tableData = [];
          this.totalItems = 0;
        }
        this.isLoading = false;
      },
      error: (error) => {
        this.ts.showError('Không thể tải danh sách lãi suất');
        this.tableData = [];
        this.totalItems = 0;
        this.isLoading = false;
      },
    });
  }

  onSearchChange(event: SearchChangedEvent) {
    this.pageIndex = event.paginator.pageIndex;
    this.pageSize = event.paginator.pageSize;
    this.keyword = event.searchTerm ?? '';
    this.loadData();
  }

  onRowClick(row: InterestRateOption) {
    this.selectedRow = row;
  }

  onRowDoubleClick(row: InterestRateOption) {
    this.selectedRow = row;
    this.onSave();
  }

  onSave() {
    if (!this.selectedRow) {
      this.ts.showError('Vui lòng chọn một mã lãi suất');
      return;
    }
    this.dialogRef.close(this.selectedRow);
  }

  onCancel() {
    this.dialogRef.close();
  }
}
