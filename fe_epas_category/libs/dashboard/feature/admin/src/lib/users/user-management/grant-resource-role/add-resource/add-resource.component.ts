import { ChangeDetectorRef, Component, EventEmitter, Inject, OnDestroy, OnInit, Output } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Columns, ToastService } from '@mfe/service-common';
import { Resource, ResourceService } from 'admin/data-access';
import { ReplaySubject } from 'rxjs';
import { TableAction, TableColumn, TableConfig } from 'table-select';

@Component({
  selector: 'lib-add-resource',
  templateUrl: './add-resource.component.html',
  styleUrls: ['./add-resource.component.scss'],
})
export class AddResourceComponent implements OnInit, OnDestroy {
  isLoading = true;
  resourceTypeId: number;
  dataSelected: Resource[] = [];
  dataTable: Resource[] = [];
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);
    columns: TableColumn[] = [
    {
      key: 'resourceCode',
      label: 'Mã tài nguyên',
      sortable: true,
      primaryKey: true,
    },
    { key: 'resourceName', label: 'Tên tài nguyên', sortable: true },
    { key: 'resourceDesc', label: 'Mô tả', sortable: true },
  ];
  config: TableConfig = {
    title: 'Danh sách chọn tài nguyên',
  };

  actions: TableAction[] = [
    {
      label: 'Chọn',
      icon: 'add',
      color: 'success',
      action: (items: Resource[]) => this.onSelect(items),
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
    private resourceService: ResourceService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private dialogRef: MatDialogRef<AddResourceComponent>,
    private dialog: MatDialog,
    @Inject(MAT_DIALOG_DATA) public data: {resourceTypeId: number, removedResource: Resource[]}
  ) {
    if (data.resourceTypeId) {
      this.resourceTypeId = data.resourceTypeId
    }
    if (data.removedResource) {
      this.dataTable = data.removedResource.filter(item => item.resourceTypeCode)
    }
  }
  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
  ngOnInit(): void {
    this.getData(this.data.resourceTypeId);
  }

  getData(resourceTypeId: number) {
    this.resourceService
      .getAllResourceByResourceTypeId(resourceTypeId)
      .subscribe({
        next: (res) => {
          this.dataTable = this.dataTable.concat(res);
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.isLoading = false;
          this.cdr.detectChanges();
          this.toastService.showError('Lỗi lấy dữ liệu', 'Error');
        },
      });
  }

  onSelect(resources: Resource[]) {
    console.log("list resource", JSON.stringify(resources));


    if (resources.length === 0) return;

    this.dataSelected.push(...resources);

    this.dialogRef.close(this.dataSelected);

    this.cdr.detectChanges();
  }

  onClose() {
    this.dialogRef.close(true);
  }
}
