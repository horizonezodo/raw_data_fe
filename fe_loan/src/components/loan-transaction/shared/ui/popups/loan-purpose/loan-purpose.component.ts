import { Component, inject, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { TbFeComponent, BtnComponent, TbfeConfig, ColumnsTbfeConfig } from '@epas/core';

@Component({
  selector: 'app-loan-purpose',
  imports: [
    TbFeComponent,
    BtnComponent
  ],
  templateUrl: './loan-purpose.component.html',
  styleUrl: './loan-purpose.component.scss',
})
export class LoanPurposeComponent implements OnInit {
  public dialogRef = inject(MatDialogRef<LoanPurposeComponent>);

  title: string = 'Chọn mục đích vay vốn';
  tbConfig: TbfeConfig = {
    sort: false,
    paginator: true,
    selectedOne: false,
    add: false,
    downloadExcel: false,
    search: true,
    viewColumn: true,
    showHeader: true,
    stt: true
  };

  pageSize: number = 10;
  currentPage: number = 0;
  isLoading: boolean = false;
  totalItems: number = 0;
  dataTable: any[] = [];

  columns: ColumnsTbfeConfig[] = [
    { key: 'accNumber', label: 'Mã mục đích' },
    { key: 'accName', label: 'Tên mục đích' },
  ];

  ngOnInit(): void {
    this.dataTable = [
      {
        accNumber: 'MD001',
        accName: 'Vay tiêu dùng cá nhân',
      },
      {
        accNumber: 'MD002',
        accName: 'Vay mua nhà',
      },
      {
        accNumber: 'MD003',
        accName: 'Vay mua ô tô',
      },
      {
        accNumber: 'MD004',
        accName: 'Vay sản xuất kinh doanh',
      },
      {
        accNumber: 'MD005',
        accName: 'Vay đầu tư dự án',
      },
      {
        accNumber: 'MD006',
        accName: 'Vay du học',
      },
      {
        accNumber: 'MD007',
        accName: 'Vay y tế',
      },
      {
        accNumber: 'MD008',
        accName: 'Vay sửa chữa nhà',
      },
      {
        accNumber: 'MD009',
        accName: 'Vay thấu chi',
      },
      {
        accNumber: 'MD010',
        accName: 'Vay cầm cố tài sản',
      },
    ];

    this.totalItems = this.dataTable.length;
  }

  save(data: any) {
    this.dialogRef.close(data);
  }

  closeModal() {
    this.dialogRef.close(false);
  }
}
