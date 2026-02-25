import { Component, inject, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Action, ActionTbfeConfig, BtnComponent, ColumnsTbfeConfig, ConfirmDialogComponent, MODAL_SIZE, TbFeComponent, TbfeConfig } from '@epas/core';
import { LoanRequestComponent } from '../loan-request/loan-request.component';

@Component({
  selector: 'app-loan-menber-info',
  imports: [
    BtnComponent,
    TbFeComponent
  ],
  templateUrl: './loan-menber-info.component.html',
  styleUrl: './loan-menber-info.component.scss',
})
export class LoanMenberInfoComponent implements OnInit {
  private readonly dialog = inject(MatDialog);

  @Input() isResult: boolean = false;

  title: string = 'Thông tin hội viên';
  subtitle: string = '';

  tbConfig: TbfeConfig = {
    sort: false,
    paginator: true,
    selectedOne: false,
    add: false,
    downloadExcel: false,
    search: false,
    viewColumn: false,
    showHeader: false,
    stt: true
  };

  pageSize: number = 10;
  currentPage: number = 0;
  isLoading: boolean = false;
  totalItems: number = 0;
  dataTable: any[] = [];

  columns: ColumnsTbfeConfig[] = [
    { key: 'customerCode', label: 'Mã khách hàng' },
    { key: 'customerName', label: 'Tên khách hàng' },
    { key: 'idNumber', label: 'Số CCCD' },
    { key: 'phoneNumber', label: 'Số điện thoại' },
    { key: 'address', label: 'Địa chỉ' },
    { key: 'loanAmount', label: 'Số tiền vay' },
    { key: 'loanDuration', label: 'Số tháng' },
    { key: 'interestPeriod', label: 'Kỳ trả lãi' },
  ];


  actions: ActionTbfeConfig[] = [
    {
      type: 'edit',
      onClick: (row: any) => this.editRow(row),
    },
    {
      type: 'delete',
      onClick: (row: any) => {
        this.openConfirmDelete(row);
      },
    },
  ];

  ngOnInit(): void {
    this.dataTable = [
      {
        customerCode: 'HV001',
        customerName: 'Nguyễn Văn A',
        idNumber: '012345678901',
        phoneNumber: '0987654321',
        address: 'Hoàn Kiếm, Hà Nội',
        loanAmount: 50000000,
        loanDuration: 12,
        interestPeriod: 'Hàng tháng',
      },
      {
        customerCode: 'HV002',
        customerName: 'Trần Thị B',
        idNumber: '023456789012',
        phoneNumber: '0978123456',
        address: 'Đống Đa, Hà Nội',
        loanAmount: 120000000,
        loanDuration: 24,
        interestPeriod: 'Hàng quý',
      },
      {
        customerCode: 'HV003',
        customerName: 'Lê Văn C',
        idNumber: '034567890123',
        phoneNumber: '0967234567',
        address: 'Cầu Giấy, Hà Nội',
        loanAmount: 80000000,
        loanDuration: 18,
        interestPeriod: 'Hàng tháng',
      },
      {
        customerCode: 'HV004',
        customerName: 'Phạm Thị D',
        idNumber: '045678901234',
        phoneNumber: '0956345678',
        address: 'Hai Bà Trưng, Hà Nội',
        loanAmount: 200000000,
        loanDuration: 36,
        interestPeriod: 'Hàng quý',
      },
      {
        customerCode: 'HV005',
        customerName: 'Hoàng Văn E',
        idNumber: '056789012345',
        phoneNumber: '0945456789',
        address: 'Thanh Xuân, Hà Nội',
        loanAmount: 30000000,
        loanDuration: 6,
        interestPeriod: 'Hàng tháng',
      },
    ];

    this.totalItems = this.dataTable.length;
  }


  editRow(data: any) {
    this.openModal(data, Action.EDIT);
  }

  onAdd() {
    this.openModal(null, Action.ADD);
  }

  openModal(data: any, action?: string) {
    const dialogRef = this.dialog.open(LoanRequestComponent, {
      data: { data, action: action },
      ...MODAL_SIZE.EXTRA_LARGE,
      autoFocus: false,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          if (action === Action.ADD) {
            // thêm mới
            this.dataTable = [data, ...this.dataTable];
            this.totalItems = this.dataTable.length;
          }

          if (action === Action.EDIT) {
            // cập nhật
            const index = this.dataTable.findIndex(
              item => item.id === data.id // đổi id theo key của bạn
            );

            if (index !== -1) {
              this.dataTable[index] = data;
              this.dataTable = [...this.dataTable]; // trigger change detection
            }
          }
        }
      },
    });
  }

  viewRow(data: any) {
    this.openModal(data, Action.VIEW);
  }

  openConfirmDelete(row: any) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.dataTable = this.dataTable.filter(item => item.customerCode !== row.customerCode);
          this.totalItems = this.dataTable.length;
        }
      },
    });
  }

}
