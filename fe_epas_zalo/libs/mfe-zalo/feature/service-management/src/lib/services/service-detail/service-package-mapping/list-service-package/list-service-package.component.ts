import { Component, Inject, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DataDialog, ToastService } from '@mfe/service-common';
import { ServicePackage, ServicePackageMapping, ServiceService } from 'mfe-zalo/data-access';
import { TableAction, TableColumn, TableConfig } from 'table-select';

@Component({
  selector: 'lib-list-service-package',
  templateUrl: './list-service-package.component.html',
  styleUrls: ['./list-service-package.component.scss'],
})
export class ListServicePackageComponent implements OnInit {
  formData: FormGroup;
  dataSelected: ServicePackage[] = [];
  dataTable: ServicePackage[] = [];

  columns: TableColumn[] = [
    { key: 'maGoiDvu', label: 'Mã gói dịch vụ', sortable: true, primaryKey: true },
    { key: 'tenGoiDvu', label: 'Tên gói dịch vụ', sortable: true },
    { key: 'mota', label: 'Mô tả', width: 400 },
    { key: 'tthaiNvu', label: 'Trạng thái hoạt động', sortable: true },
    { key: 'ngayTao', label: 'Ngày tạo', sortable: true },
  ];

  config: TableConfig = {
    title: 'Danh sách gói dịch vụ',
  };

  actions: TableAction[] = [
    {
      label: 'Chọn',
      icon: 'add',
      color: 'success',
      action: (items: ServicePackageMapping[]) => this.onSelect(items),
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
    private dialogRef: MatDialogRef<ListServicePackageComponent>,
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
    this.serviceService.getListGoiDvu().subscribe({
      next: (res) => {
        if (res.status === 200) {
          this.dataTable = res.data.filter((item: ServicePackage) =>
            !this.dataSelected.some((selected) => selected.maGoiDvu === item.maGoiDvu)
          );
        }
      },
      error: (err) => {
        console.log("Không lấy được danh sách gói dịch vụ mapping: ", err);
      }
    });
  }

  // getCommonNameByValue(key: string, value: string): string | undefined {
  //   const items = this.commonData[key];
  //   if (!items) {
  //     return "";
  //   }
  //   const item = items.find(item => item.value === value);
  //   return item ? item.name : "";
  // }

  onSelect(items: ServicePackageMapping[]) {
    if (items.length === 0) return;

    const formArray = this.formData.get('gdvDtos') as FormArray;
    items.forEach(item => {
      formArray.push(this.fb.group({
        maGoiDvu: item.maGoiDvu || '',
        tenGoiDvu: item.tenGoiDvu || '',
        mota: item.mota || '',
        tthaiNvu: item.tthaiNvu || '',
        ngayTao: item.ngayTao || '',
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
