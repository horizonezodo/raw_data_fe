import { Component, Inject } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DataDialog, ToastService } from '@mfe/service-common';
import { ServiceService, Transaction } from 'mfe-zalo/data-access';
import { TableAction, TableColumn, TableConfig } from 'table-select';

@Component({
  selector: 'lib-transaction-types',
  templateUrl: './transaction-types.component.html',
  styleUrls: ['./transaction-types.component.scss'],
})
export class TransactionTypesComponent {
  formData: FormGroup;
  dataSelected: Transaction[] = [];
  dataTable: Transaction[] = [];

  columns: TableColumn[] = [
    { key: 'maLoaiGdich', label: 'Mã loại giao dịch', sortable: true, primaryKey: true },
    { key: 'tenLoaiGdich', label: 'Tên loại giao dịch', sortable: true },
  ];

  config: TableConfig = {
    title: 'Danh sách loại giao dịch',
  };

  actions: TableAction[] = [
    {
      label: 'Chọn',
      icon: 'add',
      color: 'success',
      action: (items: Transaction[]) => this.onSelect(items),
      btnSelect: true,
    },
    {
      label: 'Đóng',
      icon: 'close',
      color: 'secondary',
      action: () => this.onClose(),
    },
  ];

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<TransactionTypesComponent>,
    private toastService: ToastService,
    private serviceService: ServiceService,
    @Inject(MAT_DIALOG_DATA) public country: DataDialog<any>
  ) {
    if (country.data) {
      this.formData = country.data.formData;
      this.dataSelected = country.data.dataSelected || [];
    }
  }

  ngOnInit(): void {
    this.loadDataTable();
  }

  loadDataTable() {
    this.serviceService.getListLoaiGiaoDich().subscribe({
      next: (res) => {
        if (res.status === 200) {
          this.dataTable = res.data.filter((item: Transaction) =>
            !this.dataSelected.some((selected) => selected.maLoaiGdich === item.maLoaiGdich)
          );
        }
      },
      error: (err) => {
        console.log("Không lấy được danh sách giao dịch: ", err);
      }
    });
  }

  onSelect(items: Transaction[]) {
    if (items.length === 0) return;

    const formArray = this.formData.get('gdDtos') as FormArray;
    items.forEach(item => {
      formArray.push(this.fb.group({
        maLoaiGdich: item.maLoaiGdich || '',
        tenLoaiGdich: item.tenLoaiGdich || ''
      }));
    });

    this.dialogRef.close(items);
  }

  onClose() {
    if (this.dialogRef) {
      this.dialogRef.close();
    }
  }
}
