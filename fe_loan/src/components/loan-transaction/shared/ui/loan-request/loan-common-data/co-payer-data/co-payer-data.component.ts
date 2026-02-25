import { Component, inject, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { TbfeConfig, ColumnsTbfeConfig, ActionTbfeConfig, Action, MODAL_SIZE, ConfirmDialogComponent, BtnComponent, TbFeComponent } from '@epas/core';
import { CoPayerComponent } from '../../../popups/co-payer/co-payer.component';

@Component({
  selector: 'app-co-payer-data',
  imports: [
    BtnComponent,
    TbFeComponent
  ],
  templateUrl: './co-payer-data.component.html',
  styleUrl: './co-payer-data.component.scss',
})
export class CoPayerDataComponent implements OnInit {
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

  columns: ColumnsTbfeConfig[] = [
    { key: 'customerName', label: 'Tên người đồng trả nợ' },
    { key: 'idNumber', label: 'Số CCCD' },
    { key: 'phoneNumber', label: 'Số điện thoại' },
    { key: 'relationship', label: 'Quan hệ với người vay' },
  ];

  ngOnInit(): void {
    this.dataTable = [
      {
        customerName: 'Nguyễn Văn A',
        idNumber: '012345678901',
        phoneNumber: '0987654321',
        relationship: 'Vợ/Chồng',
      },
      {
        customerName: 'Trần Thị B',
        idNumber: '023456789012',
        phoneNumber: '0978123456',
        relationship: 'Anh/Chị',
      },
      {
        customerName: 'Lê Văn C',
        idNumber: '034567890123',
        phoneNumber: '0967234567',
        relationship: 'Bố',
      },
      {
        customerName: 'Phạm Thị D',
        idNumber: '045678901234',
        phoneNumber: '0956345678',
        relationship: 'Mẹ',
      },
      {
        customerName: 'Hoàng Văn E',
        idNumber: '056789012345',
        phoneNumber: '0945456789',
        relationship: 'Bạn bè',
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
    const dialogRef = this.dialog.open(CoPayerComponent, {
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
