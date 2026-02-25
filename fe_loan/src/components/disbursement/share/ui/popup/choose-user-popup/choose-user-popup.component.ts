import { Component, inject } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { TbfeConfig, ColumnsTbfeConfig, BtnComponent, TbFeComponent } from '@epas/core';

@Component({
  selector: 'app-choose-user-popup',
  imports: [
    TbFeComponent,
    BtnComponent
  ],
  templateUrl: './choose-user-popup.component.html',
  styleUrl: './choose-user-popup.component.scss',
})
export class ChooseUserPopupComponent {
  public dialogRef = inject(MatDialogRef<ChooseUserPopupComponent>);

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
  dataTable: any[] = [
    {
      transactionUserCode: 'USR001',
      transactionUserName: 'NGUYEN VAN A',
      identificationNumber: '001088000001',
      address: '123 Nguyen Trai, Thanh Xuan, Ha Noi',
    },
    {
      transactionUserCode: 'USR002',
      transactionUserName: 'TRAN THI B',
      identificationNumber: '001088000002',
      address: '456 Le Loi, Quan 1, TP. Ho Chi Minh',
    },
    {
      transactionUserCode: 'USR003',
      transactionUserName: 'PHAM VAN C',
      identificationNumber: '001088000003',
      address: '789 Tran Hung Dao, Hai Chau, Da Nang',
    },
    {
      transactionUserCode: 'USR004',
      transactionUserName: 'LE THI D',
      identificationNumber: '001088000004',
      address: '101 Nguyen Hue, Quan 1, TP. Ho Chi Minh',
    },
    {
      transactionUserCode: 'USR005',
      transactionUserName: 'HOANG VAN E',
      identificationNumber: '001088000005',
      address: '202 Cau Giay, Cau Giay, Ha Noi',
    },
    {
      transactionUserCode: 'USR006',
      transactionUserName: 'VU THI F',
      identificationNumber: '001088000006',
      address: '303 Dinh Tien Hoang, Hoan Kiem, Ha Noi',
    },
    {
      transactionUserCode: 'USR007',
      transactionUserName: 'DANG VAN G',
      identificationNumber: '001088000007',
      address: '404 Vo Van Kiet, Son Tra, Da Nang',
    },
    {
      transactionUserCode: 'USR008',
      transactionUserName: 'BUI THI H',
      identificationNumber: '001088000008',
      address: '505 Le Duan, Hai Chau, Da Nang',
    },
    {
      transactionUserCode: 'USR009',
      transactionUserName: 'DO VAN I',
      identificationNumber: '001088000009',
      address: '606 Nguyen Van Cu, Quan 5, TP. Ho Chi Minh',
    },
    {
      transactionUserCode: 'USR010',
      transactionUserName: 'NGO THI K',
      identificationNumber: '001088000010',
      address: '707 Xuan Thuy, Cau Giay, Ha Noi',
    },
  ];

  columns: ColumnsTbfeConfig[] = [
    { key: 'transactionUserCode', label: 'Mã người giao dịch', width: '200px' },
    { key: 'transactionUserName', label: 'Tên người giao dịch', width: '200px' },
    { key: 'identificationNumber', label: 'Số CCCD', width: '150px' },
    { key: 'address', label: 'Địa chỉ', width: '300px' },
  ];

  save(data: any) {
    this.dialogRef.close(data);
  }

  closeModal() {
    this.dialogRef.close(false);
  }
}
