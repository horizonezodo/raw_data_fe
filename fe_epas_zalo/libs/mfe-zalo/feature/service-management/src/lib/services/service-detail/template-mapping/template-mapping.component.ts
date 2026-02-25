import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ToastService } from '@mfe/service-common';
import { TemplateMapping } from 'mfe-zalo/data-access';
import { MODAL_SIZE } from 'regex';
import { TableAction, TableColumn, TableConfig } from 'table-select';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { TemplateDetailComponent } from './template-detail/template-detail.component';

@Component({
  selector: 'lib-template-mapping',
  templateUrl: './template-mapping.component.html',
  styleUrls: ['./template-mapping.component.scss'],
})
export class TemplateMappingComponent implements OnInit {
  @Input() formData: FormGroup;
  @Input() isView: boolean;

  columns: TableColumn[] = [
    { key: 'maDvi', label: 'Mã đơn vị', sortable: true },
    { key: 'tenDvi', label: 'Tên đơn vị', sortable: true },
    { key: 'zoaId', label: 'ZOA ID' },
    { key: 'maMau', label: 'Mã mẫu biểu', sortable: true, primaryKey: true },
    { key: 'tenMau', label: 'Tên mẫu biểu', sortable: true },
  ];

  config: TableConfig = {
    title: 'Danh sách mẫu biểu mapping',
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
      action: (items: TemplateMapping[]) => this.onSelect(items),
      btnSelect: true,
    },
  ];

  constructor(
    private dialog: MatDialog,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    if (this.isView) {
      this.actions = []
    }
  }

  get dataTable(): TemplateMapping[] {
    return this.formData.getRawValue().tempDtos || [];
  }

  openModal(data?: any) {
    const sizeModal = MODAL_SIZE.MEDIUM;
    const dialogRef = this.dialog.open(TemplateDetailComponent, {
      data: { data },
      width: sizeModal.width,
      height: sizeModal.height
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          // this.onSearch();
        }
      }
    });
  };

  onSelect(items: TemplateMapping[]) {
    if (items.length === 0) return;
    this.openConfirmSelectAll(items);
  }

  openConfirmSelectAll(obj: TemplateMapping[]) {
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
          const formArray = this.formData.get('tempDtos');
          if (formArray) {
            obj.forEach((item) => {
              const index = formArray.value.findIndex(
                (x: TemplateMapping) => x.maMau === item.maMau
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
      dataSelected: this.dataTable,
      formData: this.formData
    }
    this.openModal(data);
  }
}
