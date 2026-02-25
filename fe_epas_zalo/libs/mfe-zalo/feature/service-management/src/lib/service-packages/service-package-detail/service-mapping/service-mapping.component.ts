import { Component, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ToastService } from '@mfe/service-common';
import { MappingDvuData } from 'mfe-zalo/data-access';
import { TableAction, TableColumn, TableConfig } from 'table-select';
import { ListServiceComponent } from './list-service/list-service.component';
import { MODAL_SIZE } from 'regex';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { FormArray, FormGroup } from '@angular/forms';

@Component({
  selector: 'lib-service-mapping',
  templateUrl: './service-mapping.component.html',
  styleUrls: ['./service-mapping.component.scss'],
})
export class ServiceMappingComponent implements OnInit {
  @Input() formData: FormGroup;
  constructor(
    private dialog: MatDialog,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    // console.log("MappingDvuData", this.formData.value.mappingDvuDtos);
  }

  columns: TableColumn[] = [
    { key: 'maDvu', label: 'Mã dịch vụ', sortable: true, primaryKey: true },
    { key: 'tenDvu', label: 'Tên dịch vụ', sortable: true },
    { key: 'maLoaiDvu', label: 'Mã loại dịch vụ', sortable: true },
    { key: 'tenLoaiDvu', label: 'Tên loại dịch vụ', sortable: true },
  ];

  config: TableConfig = {
    title: 'Danh sách dịch vụ mapping',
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
      action: (items: MappingDvuData[]) => this.onSelect(items),
      btnSelect: true,
    },
  ];

  openModal(data?: any) {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(ListServiceComponent, {
      data: { data },
      width: sizeModal.width,
      height: sizeModal.height
    });
    // dialogRef.afterClosed().subscribe({
    //   next: (res) => {
    //     if (res) {
    //       this.onSearch();
    //     }
    //   }
    // });
  };


  onSelect(items: MappingDvuData[]) {
    if (items.length === 0) return;
    console.log('Sản phẩm đã chọn:', items);
    this.openConfirmSelectAll(items);
  }

  openConfirmSelectAll(obj: MappingDvuData[]) {
    if (!obj.length) return;
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal?.width,
      height: sizeModal?.height,
      data: obj.length,
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          const formArray = this.formData.get('mappingDvuDtos');
          if (formArray) {
            obj.forEach((item) => {
              const index = formArray.value.findIndex(
                (x: MappingDvuData) => x.maDvu === item.maDvu
              );
              if (index !== -1) {
                (formArray as FormArray).removeAt(index);
              }
            });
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
      dataSelected: this.formData.value.mappingDvuDtos,
      formData: this.formData
    }
    this.openModal(data);
  }
}
