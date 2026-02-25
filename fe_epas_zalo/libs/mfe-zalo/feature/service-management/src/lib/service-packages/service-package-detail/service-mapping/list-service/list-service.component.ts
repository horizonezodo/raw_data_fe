import { Component, Inject, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DataDialog, ToastService } from '@mfe/service-common';
import { MappingDvuData, ServiceService } from 'mfe-zalo/data-access';
import { TableAction, TableColumn, TableConfig } from 'table-select';

@Component({
  selector: 'lib-list-service',
  templateUrl: './list-service.component.html',
  styleUrls: ['./list-service.component.scss'],
})
export class ListServiceComponent implements OnInit {
  formData: FormGroup;
  dataSelected: MappingDvuData[] = [];
  dataTable: MappingDvuData[] = [];

  columns: TableColumn[] = [
    { key: 'maDvu', label: 'Mã dịch vụ', sortable: true, primaryKey: true },
    { key: 'tenDvu', label: 'Tên dịch vụ', sortable: true },
    { key: 'maLoaiDvu', label: 'Mã loại dịch vụ', sortable: true },
    { key: 'tenLoaiDvu', label: 'Tên loại dịch vụ', sortable: true },
  ];

  config: TableConfig = {
    title: 'Danh sách dịch vụ mapping',
    showSearch: true,
  };

  actions: TableAction[] = [
    {
      label: 'Chọn',
      icon: 'add',
      color: 'success',
      action: (items: MappingDvuData[]) => this.onSelect(items),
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
    private dialogRef: MatDialogRef<ListServiceComponent>,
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
    this.serviceService.findAll().subscribe({
      next: (res: any) => {
        this.dataTable = res.data.content.filter((item: MappingDvuData) =>
          !this.dataSelected.some((selected) => selected.maDvu === item.maDvu)
        );
      },
      error: (err: any) => {
        console.log("Không lấy được danh sách dịch vụ: ", err);
      }
    });
  }


  onSelect(items: MappingDvuData[]) {
    if (items.length === 0) return;

    const formArray = this.formData.get('mappingDvuDtos') as FormArray;
    items.forEach(item => {
      formArray.push(this.fb.group({
        maDvu: item.maDvu || '',
        tenDvu: item.tenDvu || '',
        maLoaiDvu: item.maLoaiDvu || '',
        tenLoaiDvu: item.tenLoaiDvu || '',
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
