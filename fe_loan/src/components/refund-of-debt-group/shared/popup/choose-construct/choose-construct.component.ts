import { ChooseAccountPopupComponent } from '@/components/disbursement/share/ui/popup/choose-account-popup/choose-account-popup.component';
import { Component, inject, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { TbFeComponent, BtnComponent, ColumnsTbfeConfig, TbfeConfig } from '@epas/core';

@Component({
  selector: 'app-choose-construct',
  imports: [
    TbFeComponent,
    BtnComponent
  ],
  templateUrl: './choose-construct.component.html',
  styleUrl: './choose-construct.component.scss',
})
export class ChooseConstructComponent implements OnInit {
  public dialogRef = inject(MatDialogRef<ChooseAccountPopupComponent>);

  title: string = 'Chọn hợp đồng tín dụng';
  tbConfig: TbfeConfig = {
    sort: false,
    paginator: false,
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
    { key: 'contractNumber', label: 'Số hợp đồng' },
    { key: 'customerName', label: 'Tên khách hàng' },
    { key: 'idNumber', label: 'Số CCCD' },
    { key: 'interestRate', label: 'Lãi suất (%)' },
    { key: 'outstandingBalance', label: 'Dư nợ', type: 'number' },
  ];

  ngOnInit(): void {
    this.dataTable = [
      {
        contractNumber: '110000001',
        customerName: 'Nguyễn Văn A',
        idNumber: '001201234567',
        interestRate: 9.5,
        outstandingBalance: 50000000,
      },
      {
        contractNumber: '110000002',
        customerName: 'Trần Thị B',
        idNumber: '001202345678',
        interestRate: 10.2,
        outstandingBalance: 120000000,
      },
      {
        contractNumber: '110000003',
        customerName: 'Công ty TNHH ABC',
        idNumber: '0101234567',
        interestRate: 8.8,
        outstandingBalance: 2350000000,
      },
      {
        contractNumber: '110000004',
        customerName: 'Phạm Văn C',
        idNumber: '001203456789',
        interestRate: 11.5,
        outstandingBalance: -500000000,
      },
      {
        contractNumber: '110000005',
        customerName: 'Hoàng Thị D',
        idNumber: '001204567890',
        interestRate: 9.2,
        outstandingBalance: 15600000,
      },
      {
        contractNumber: '110000006',
        customerName: 'Lê Văn E',
        idNumber: '001205678901',
        interestRate: 10.1,
        outstandingBalance: 89000000,
      },
      {
        contractNumber: '110000007',
        customerName: 'Nguyễn Thị F',
        idNumber: '001206789012',
        interestRate: 7.5,
        outstandingBalance: 45000000,
      },
      {
        contractNumber: '110000008',
        customerName: 'Đoàn Văn G',
        idNumber: '001207890123',
        interestRate: 9.8,
        outstandingBalance: 67000000,
      },
      {
        contractNumber: '110000009',
        customerName: 'Vũ Thị H',
        idNumber: '001208901234',
        interestRate: 12.3,
        outstandingBalance: -120000000,
      },
      {
        contractNumber: '110000010',
        customerName: 'Công ty CP XYZ',
        idNumber: '0109876543',
        interestRate: 8.2,
        outstandingBalance: 5600000000,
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
