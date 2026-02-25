import { Component, inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ColumnsTbbeConfig, SearchChangedEvent, ToastService } from '@epas/core';
import { ProductProcessService } from '@/services/product-process.service';
import { BaseSelectDialogComponent } from '../base-select-dialog.component';

export interface ClassificationOption {
  accClassCode?: string;
  accClassName?: string;
}

@Component({
  selector: 'app-select-classification',
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    BaseSelectDialogComponent
  ],
  templateUrl: './select-classification.component.html',
})
export class SelectClassificationComponent implements OnInit {
  private readonly dialogRef = inject(MatDialogRef<SelectClassificationComponent>);
  private readonly ts = inject(ToastService);
  private readonly productProcessService = inject(ProductProcessService);
  public data = inject(MAT_DIALOG_DATA);

  keyword = '';
  pageIndex = 0;
  pageSize = 10;
  totalItems = 0;
  tableData: ClassificationOption[] = [];
  isLoading = false;
  selectedRow?: ClassificationOption;

  headerText = 'Chọn mã phân loại';
  columns: ColumnsTbbeConfig[] = [
    { key: 'accClassCode', label: 'Mã phân loại' },
    { key: 'accClassName', label: 'Tên phân loại' },
  ];

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.isLoading = true;
    const pageable = { page: this.pageIndex, size: this.pageSize };
    this.productProcessService.getClassificationList(this.keyword, pageable).subscribe({
      next: (response) => {
        if (response?.data) {
          this.tableData = response.data.content || [];
          this.totalItems = response.data.totalElements || 0;
        } else {
          this.tableData = [];
          this.totalItems = 0;
        }
        this.isLoading = false;
      },
      error: (error) => {
        this.ts.showError('Không thể tải danh sách phân loại');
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

  onRowClick(row: ClassificationOption) {
    this.selectedRow = row;
  }

  onRowDoubleClick(row: ClassificationOption) {
    this.selectedRow = row;
    this.onSave();
  }

  onSave() {
    if (!this.selectedRow) {
      this.ts.showError('Vui lòng chọn một mã phân loại');
      return;
    }
    this.dialogRef.close(this.selectedRow);
  }

  onCancel() {
    this.dialogRef.close();
  }
}
