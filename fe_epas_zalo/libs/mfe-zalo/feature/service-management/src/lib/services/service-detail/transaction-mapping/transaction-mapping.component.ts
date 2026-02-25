import { Component, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Transaction } from 'mfe-zalo/data-access';
import { TransactionTypesComponent } from './transaction-types/transaction-types.component';
import { MODAL_SIZE } from 'regex';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { TableAction, TableColumn, TableConfig } from 'table-select';
import { ToastService } from '@mfe/service-common';
import { FormArray, FormGroup } from '@angular/forms';

@Component({
  selector: 'lib-transaction-mapping',
  templateUrl: './transaction-mapping.component.html',
  styleUrls: ['./transaction-mapping.component.scss']
})
export class TransactionMappingComponent implements OnInit {
  @Input() formData: FormGroup;
  @Input() isView: boolean;

  columns: TableColumn[] = [
    { key: 'maLoaiGdich', label: 'Mã loại giao dịch', sortable: true, primaryKey: true },
    { key: 'tenLoaiGdich', label: 'Tên loại giao dịch', sortable: true },
  ];

  config: TableConfig = {
    title: 'Danh sách loại giao dịch mapping',
    showSearch: false,
  };

  actions: TableAction[] = [
    {
      label: 'Thêm mới',
      icon: 'add',
      color: 'primary',
      action: () => this.onAdd(),
    },
    {
      label: 'Xóa',
      icon: 'delete',
      color: 'danger',
      width: 80,
      action: (items: Transaction[]) => this.onSelect(items),
      btnSelect: true,
    },
  ];

  dataTable: Transaction[] = [];

  constructor(
    private dialog: MatDialog,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    if (this.isView) {
      this.actions = []
    }

    this.dataTable = this.formData.getRawValue().gdDtos || [];
  }

  openModal(data?: any) {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(TransactionTypesComponent, {
      data: { data },
      width: sizeModal.width,
      height: sizeModal.height
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.dataTable = this.formData.getRawValue().gdDtos;
        }
      }
    });
  };

  onSelect(items: Transaction[]) {
    if (items.length === 0) return;
    this.openConfirmSelectAll(items);
  }

  openConfirmSelectAll(obj: Transaction[]) {
    if (!obj.length) return;
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal?.width ?? '400px',
      height: sizeModal?.height ?? '200px',
      data: obj.length,
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          const formArray = this.formData.get('gdDtos');
          if (formArray) {
            obj.forEach((item) => {
              const index = formArray.value.findIndex(
                (x: Transaction) => x.maLoaiGdich === item.maLoaiGdich
              );
              if (index !== -1) {
                (formArray as FormArray).removeAt(index);
              }
            });
            this.dataTable = formArray.value;
            this.toastService.showSuccess('Đã xóa thành công');
          } else {
            this.toastService.showError('Không tìm thấy dữ liệu để xóa');
          }
        }
      },
    });
  }

  onAdd() {
    const data = {
      dataSelected: this.dataTable,
      formData: this.formData
    }
    this.openModal(data);
  }
}
