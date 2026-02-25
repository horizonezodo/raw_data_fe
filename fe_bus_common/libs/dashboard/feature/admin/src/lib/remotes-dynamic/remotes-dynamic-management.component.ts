import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardFlexComponent } from 'card-flex';
import { TableFlexComponent } from 'table-flex';
import { MatAccordion } from '@angular/material/expansion';
import { RemoteDynamicService, RemoteUrl } from 'admin/data-access';
import { Action, Columns, OptionTable, ToastService } from '@mfe/service-common';
import { MatDialog } from '@angular/material/dialog';
import { MODAL_SIZE } from 'regex';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { RemotesDynamicDetailComponent } from './remotes-dynamic-detail/remotes-dynamic-detail.component';

@Component({
  selector: 'lib-remotes-dynamic-management',
  standalone: true,
  imports: [CommonModule, CardFlexComponent, TableFlexComponent],
  templateUrl: './remotes-dynamic-management.component.html',
  styleUrls: ['./remotes-dynamic-management.component.scss'],
})
export class RemotesDynamicManagementComponent implements OnInit{
  @ViewChild(MatAccordion) accordion: MatAccordion;
  isLoading = true;
  remoteData: any[] = [];
  options: OptionTable =
    {
      sort: true,
      paginator: true,
      selectAll: false,
      selectOne: false,
      add: true,
      download: false,
      deleteAll: false,
      search: true,
      action: [
        {
          icon: 'edit',
          color: 'primary',
          onClick: (row: RemoteUrl) => this.onSave(row, Action.EDIT)
        },
        {
          icon: 'delete',
          color: 'warn',
          onClick: (row: RemoteUrl) => this.openConfirmDelete(row)
        }
      ]
    };

  columns: Columns[] =

    [
      { name: 'remoteName', label: 'Tên MFE' },
      { name: 'remotePath', label: 'Path' },
      { name: 'remoteUrl', label: 'Địa chỉ URL MFE' },

    ];


  constructor(
    private remoteService: RemoteDynamicService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog) {
  }

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.remoteService.getAllUrl().subscribe({
      next: (res) => {
        this.remoteData = res
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
        this.toastService.showError('Lỗi lấy dữ liệu', 'Error');
      }
    });
  }

  onSave(data?: RemoteUrl, action?: string) {
    const sizeModal = MODAL_SIZE.MEDIUM;
    const dialogRef = this.dialog.open(RemotesDynamicDetailComponent, {
      data: {data, action: action },
      width: sizeModal.width,
      height: sizeModal.height
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.getData();
        }
      }
    });

  }

  openConfirmDelete(row: RemoteUrl) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteData(row);
        }
      }
    });
  };


  deleteData(row: RemoteUrl) {
    if (row.remoteName) {
      this.remoteService.delete(row.remoteName)
        .subscribe({
          next: () => {
            this.getData();
            this.toastService.showSuccess('Xóa remote thành công', 'Success');
          },
          error: () => {
            this.toastService.showError('Xóa remote thất bại', 'Errors');
          }
        });
    }
  }
}
