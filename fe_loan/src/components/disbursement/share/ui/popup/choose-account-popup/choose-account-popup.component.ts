import { Component, inject, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { BtnComponent, ColumnsTbfeConfig, TbFeComponent, TbfeConfig } from '@epas/core';

@Component({
  selector: 'app-choose-account-popup',
  imports: [
    TbFeComponent,
    BtnComponent
  ],
  templateUrl: './choose-account-popup.component.html',
  styleUrl: './choose-account-popup.component.scss',
})
export class ChooseAccountPopupComponent implements OnInit {

  public dialogRef = inject(MatDialogRef<ChooseAccountPopupComponent>);

  title: string = 'Chọn người giao dịch';
  tbConfig: TbfeConfig = {
    sort: false,
    paginator: false,
    selectedOne: false,
    add: false,
    downloadExcel: false,
    search: true,
    viewColumn: false,
    showHeader: true,
    stt: true
  };

  pageSize: number = 10;
  currentPage: number = 0;
  isLoading: boolean = false;
  totalItems: number = 0;
  dataTable: any[] = [];

  columns: ColumnsTbfeConfig[] = [
    { key: 'accNumber', label: 'Số tài khoản', width: '200px' },
    { key: 'accName', label: 'Tên tài khoản', width: '200px' },
    { key: 'accountClassificationCode', label: 'Mã phân loại tài khoản', width: '200px' },
  ];

  ngOnInit(): void {
    this.dataTable = [
      {
        accNumber: '110000001',
        accName: 'NGUYEN VAN A',
        accountClassificationCode: 'DD',
        balance: 50000000,
      },
      {
        accNumber: '110000002',
        accName: 'TRAN THI B',
        accountClassificationCode: 'FD',
        balance: 120000000,
      },
      {
        accNumber: '110000003',
        accName: 'CONG TY TNHH ABC',
        accountClassificationCode: 'DD',
        balance: 2350000000,
      },
      {
        accNumber: '110000004',
        accName: 'PHAM VAN C',
        accountClassificationCode: 'LN',
        balance: -500000000,
      },
      {
        accNumber: '110000005',
        accName: 'HOANG THI D',
        accountClassificationCode: 'DD',
        balance: 15600000,
      },
      {
        accNumber: '110000006',
        accName: 'LE VAN E',
        accountClassificationCode: 'FD',
        balance: 89000000,
      },
      {
        accNumber: '110000007',
        accName: 'NGUYEN THI F',
        accountClassificationCode: 'SAV',
        balance: 45000000,
      },
      {
        accNumber: '110000008',
        accName: 'DOAN VAN G',
        accountClassificationCode: 'DD',
        balance: 67000000,
      },
      {
        accNumber: '110000009',
        accName: 'VU THI H',
        accountClassificationCode: 'LN',
        balance: -120000000,
      },
      {
        accNumber: '110000010',
        accName: 'CONG TY CP XYZ',
        accountClassificationCode: 'DD',
        balance: 5600000000,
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
