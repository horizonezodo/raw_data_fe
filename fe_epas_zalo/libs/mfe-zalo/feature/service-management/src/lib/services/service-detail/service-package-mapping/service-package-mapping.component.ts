import { Component, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ServicePackage } from 'mfe-zalo/data-access';
import { MODAL_SIZE } from 'regex';
import { ListServicePackageComponent } from './list-service-package/list-service-package.component';
import { TableAction, TableColumn, TableConfig } from 'table-select';
import { ToastService } from '@mfe/service-common';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { FormArray, FormGroup } from '@angular/forms';

@Component({
  selector: 'lib-service-package-mapping',
  templateUrl: './service-package-mapping.component.html',
  styleUrls: ['./service-package-mapping.component.scss'],
})
export class ServicePackageMappingComponent implements OnInit {
  @Input() formData: FormGroup;
  @Input() isView: boolean;

  columns: TableColumn[] = [
    { key: 'maGoiDvu', label: 'Mã gói dịch vụ', sortable: true, primaryKey: true },
    { key: 'tenGoiDvu', label: 'Tên gói dịch vụ', sortable: true },
    { key: 'mota', label: 'Mô tả', width: 400 },
    { key: 'tthaiNvu', label: 'Trạng thái hoạt động', sortable: true },
    { key: 'ngayTao', label: 'Ngày tạo', sortable: true },
  ];

  config: TableConfig = {
    title: 'Danh sách gói dịch vụ mapping',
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
      action: (items: ServicePackage[]) => this.onSelect(items),
      btnSelect: true,
    },
  ];

  dataTable: ServicePackage[] = [];

  constructor(
    private dialog: MatDialog,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    if (this.isView) {
      this.actions = [];
    }

    this.dataTable = this.formData.getRawValue().gdvDtos || [];
  }

  openModal(data?: any) {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(ListServicePackageComponent, {
      data: { data },
      width: sizeModal.width,
      height: sizeModal.height
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.dataTable = this.formData.getRawValue().gdvDtos;
        }
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  onSelect(items: ServicePackage[]) {
    if (items.length === 0) return;
    this.openConfirmSelectAll(items);
  }

  openConfirmSelectAll(obj: ServicePackage[]) {
    if (!obj.length) return;
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
      data: obj.length,
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          const formArray = this.formData.get('gdvDtos');
          if (formArray) {
            obj.forEach((item) => {
              const index = formArray.value.findIndex(
                (x: ServicePackage) => x.maGoiDvu === item.maGoiDvu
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
