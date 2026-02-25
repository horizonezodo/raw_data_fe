import {
  Component,
  inject,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  Output,
  EventEmitter,
} from '@angular/core';

import {
  ActionTbfeConfig,
  ColumnsTbfeConfig,
  TbfeConfig,
  BtnComponent,
  TbFeComponent,
  Action,
  MODAL_SIZE,
  ConfirmDialogComponent,
} from '@epas/core';
import { CustRelnDto } from '@/interfaces/crm-txn-cust-reln.interface';
import { CustomerRelationResponseDto } from '@/interfaces/customer-register.interface';
import { MatDialog } from '@angular/material/dialog';
import { CustRelnDetailsComponent } from './cust-reln-details/cust-reln-details.component';

@Component({
  selector: 'app-cust-reln',
  imports: [BtnComponent, TbFeComponent],
  templateUrl: './cust-reln.component.html',
})
export class CustRelnComponent implements OnInit, OnChanges {
  @Input() customerRelations: CustomerRelationResponseDto[] = [];
  @Input() action: 'approve' | 'edit' | 'init' = 'init';
  @Output() customerRelationsChange = new EventEmitter<CustomerRelationResponseDto[]>();

  private readonly dialog = inject(MatDialog);

  isLoading = false;
  dataTable: CustRelnDto[] = [];

  get isDisabled(): boolean {
    return this.action === 'approve';
  }

  tbConfig: TbfeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: false,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: true,
  };

  columns: ColumnsTbfeConfig[] = [
    { key: 'relatedCustomerCode', label: 'Mã khách hàng', type: 'text' },
    { key: 'relatedCustomerName', label: 'Tên khách hàng', type: 'text' },
    { key: 'address', label: 'Địa chỉ', type: 'text' },
    { key: 'relationName', label: 'Tên quan hệ', type: 'text' },
    { key: 'reciprocalRelationName', label: 'Tên quan hệ đối ứng', type: 'text', width: '150px' },
    { key: 'relationStatusName', label: 'Trạng thái quan hệ', type: 'text', width: '150px' },
  ];

  actions: ActionTbfeConfig[] = [
    {
      type: 'edit',
      onClick: (row: CustRelnDto) => this.onEdit(row),
    },
    {
      type: 'delete',
      onClick: (row: CustRelnDto) => this.onDelete(row),
    },
  ];

  ngOnInit(): void {
    this.syncDataFromInput();
    if (this.isDisabled) {
      this.actions = [
        {
          type: 'view',
          onClick: (row: CustRelnDto) => this.onView(row),
        },
      ];
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['customerRelations']) {
      this.syncDataFromInput();
    }
  }

  private syncDataFromInput() {
    this.dataTable = this.customerRelations || [];
  }

  onAdd() {
    const dialogRef = this.dialog.open(CustRelnDetailsComponent, {
      data: {
        action: Action.ADD,
        data: this.dataTable,
        existingCustomerCodes: (this.dataTable || []).map((i) => i.relatedCustomerCode),
      },
      ...MODAL_SIZE.MEDIUM,
    });
    dialogRef
      .afterClosed()
      .subscribe((result: (CustRelnDto & { _relationTypeCode?: string }) | boolean) => {
        if (result && typeof result === 'object') {
          // Keep _relationTypeCode for future edits
          const newData = result; // Keep all fields including _relationTypeCode
          // Add new data to table
          this.dataTable = [...this.dataTable, newData as any];
          // Emit changes to parent component (without _relationTypeCode)
          const dataToEmit = this.dataTable.map(({ _relationTypeCode, ...item }: any) => item);
          this.customerRelationsChange.emit(dataToEmit);
        }
      });
  }

  onEdit(row: CustRelnDto) {
    const dialogRef = this.dialog.open(CustRelnDetailsComponent, {
      data: {
        action: Action.EDIT,
        data: row,
        existingCustomerCodes: (this.dataTable || []).map((i) => i.relatedCustomerCode),
      },
      ...MODAL_SIZE.MEDIUM,
    });
    dialogRef
      .afterClosed()
      .subscribe((result: (CustRelnDto & { _relationTypeCode?: string }) | boolean) => {
        if (result && typeof result === 'object') {
          // Update existing data in table
          const index = this.dataTable.findIndex(
            (item) =>
              item.id === row.id ||
              (item.relatedCustomerCode === row.relatedCustomerCode &&
                item.relationCode === row.relationCode),
          );
          if (index !== -1) {
            // Check if data actually changed
            const { _relationTypeCode, ...newDataWithoutRelationType } = result;
            const oldData = this.dataTable[index];
            const { _relationTypeCode: oldRelationType, ...oldDataWithoutRelationType } =
              oldData as any;

            // Only update and emit if there are actual changes
            if (
              JSON.stringify(oldDataWithoutRelationType) ===
                JSON.stringify(newDataWithoutRelationType) &&
              _relationTypeCode &&
              !oldRelationType
            ) {
              // No changes, just update _relationTypeCode internally if needed
              this.dataTable = [
                ...this.dataTable.slice(0, index),
                { ...oldData, _relationTypeCode } as any,
                ...this.dataTable.slice(index + 1),
              ];
            } else if (
              JSON.stringify(oldDataWithoutRelationType) !==
              JSON.stringify(newDataWithoutRelationType)
            ) {
              // Keep _relationTypeCode for future edits, but don't send to backend
              this.dataTable = [
                ...this.dataTable.slice(0, index),
                { ...newDataWithoutRelationType, id: row.id, _relationTypeCode } as any, // Keep _relationTypeCode internally
                ...this.dataTable.slice(index + 1),
              ];
              // Emit changes to parent component (without _relationTypeCode)
              const dataToEmit = this.dataTable.map(({ _relationTypeCode, ...item }: any) => item);
              this.customerRelationsChange.emit(dataToEmit);
            }
          }
        }
      });
  }

  onView(row: any) {
    this.dialog.open(CustRelnDetailsComponent, {
      data: {
        action: Action.VIEW,
        data: row,
      },
      ...MODAL_SIZE.MEDIUM,
    });
  }

  onDelete(row: CustRelnDto) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Xác nhận xóa',
        message: `Bạn có chắc chắn muốn xóa người có liên quan "${row.relatedCustomerName}" không?`,
      },
      ...MODAL_SIZE.SMALL,
    });

    dialogRef.afterClosed().subscribe((result: boolean) => {
      if (result) {
        // Remove item from table
        const index = this.dataTable.findIndex(
          (item) =>
            item.id === row.id ||
            (item.relatedCustomerCode === row.relatedCustomerCode &&
              item.relationCode === row.relationCode),
        );
        if (index !== -1) {
          this.dataTable = [...this.dataTable.slice(0, index), ...this.dataTable.slice(index + 1)];
          // Emit changes to parent component
          this.customerRelationsChange.emit(this.dataTable);
        }
      }
    });
  }
}
