import { Component, inject, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { TbFeComponent, BtnComponent, TbfeConfig, ColumnsTbfeConfig } from '@epas/core';

@Component({
  selector: 'app-loan-product',
  imports: [
    TbFeComponent,
    BtnComponent
  ],
  templateUrl: './loan-product.component.html',
  styleUrl: './loan-product.component.scss',
})
export class LoanProductComponent implements OnInit {
  public dialogRef = inject(MatDialogRef<LoanProductComponent>);

  title: string = 'Chọn sản phẩm cho vay';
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
    { key: 'productCode', label: 'Mã sản phẩm' },
    { key: 'productName', label: 'Tên sản phẩm' },
    { key: 'loanType', label: 'Loại vay' },
    { key: 'balance', label: 'Số dư' },
  ];


  ngOnInit(): void {
    this.dataTable = [
      {
        productCode: 'LN001',
        productName: 'Vay tiêu dùng cá nhân',
        loanType: 'Ngắn hạn',
        balance: 50000000,
      },
      {
        productCode: 'LN002',
        productName: 'Vay mua nhà',
        loanType: 'Dài hạn',
        balance: 1200000000,
      },
      {
        productCode: 'LN003',
        productName: 'Vay mua ô tô',
        loanType: 'Trung hạn',
        balance: 350000000,
      },
      {
        productCode: 'LN004',
        productName: 'Vay kinh doanh hộ cá thể',
        loanType: 'Ngắn hạn',
        balance: 200000000,
      },
      {
        productCode: 'LN005',
        productName: 'Vay sản xuất kinh doanh',
        loanType: 'Trung hạn',
        balance: 980000000,
      },
      {
        productCode: 'LN006',
        productName: 'Vay thấu chi tài khoản',
        loanType: 'Ngắn hạn',
        balance: -15000000,
      },
      {
        productCode: 'LN007',
        productName: 'Vay tín chấp cá nhân',
        loanType: 'Ngắn hạn',
        balance: 45000000,
      },
      {
        productCode: 'LN008',
        productName: 'Vay đầu tư dự án',
        loanType: 'Dài hạn',
        balance: 5600000000,
      },
      {
        productCode: 'LN009',
        productName: 'Vay du học',
        loanType: 'Dài hạn',
        balance: 780000000,
      },
      {
        productCode: 'LN010',
        productName: 'Vay cầm cố tài sản',
        loanType: 'Ngắn hạn',
        balance: 67000000,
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
