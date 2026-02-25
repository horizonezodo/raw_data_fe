import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { MatAccordion } from '@angular/material/expansion';
import { Group, GroupsService } from 'admin/data-access';
import { Columns, OptionTable, ToastService } from '@mfe/service-common';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MODAL_SIZE } from 'regex';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { FormGroupComponent } from '../group-management/form-group/form-group.component';

@Component({
  selector: 'lib-list-group',
  templateUrl: './list-group.component.html',
  styleUrls: ['./list-group.component.scss'],
})
export class ListGroupComponent implements OnInit{

  @ViewChild(MatAccordion) accordion: MatAccordion;
  isLoading = true;
  title = "Group"
  subTitle = "Danh sách nhóm người dùng"
  groupData: Group[] = [];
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
          icon: 'delete',
          color: 'warn',
          onClick: (row: Group) => this.openConfirmDelete(row)
        }
      ]
    };

  columns: Columns[] =

    [
      { name: 'name', label: 'Tên Group', type: 'link', onClick: (row: Group) => this.groupView(row) },

    ];


  constructor(
    private groupService: GroupsService,
    private router: Router,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog) {
  }

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.groupService.findAll().subscribe({
      next: (res) => {
        this.groupData = res.data;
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

  async groupView(row: Group) {
    const currentUrl = this.router.url;
    const route = `${currentUrl}/${row.id}`;
    await this.router.navigate([route]);
  }

  onAdd() {
    const sizeModal = MODAL_SIZE.SMALL;
    const dialogRef = this.dialog.open(FormGroupComponent, {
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

  openConfirmDelete(row: Group) {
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


  deleteData(row: Group) {
    if (row.id) {
      this.groupService.delete(row.id)
        .subscribe({
          next: () => {
            this.getData();
            this.toastService.showSuccess('Xóa group thành công', 'Success');
          },
          error: () => {
            this.toastService.showError('Xóa group thất bại', 'Errors');
          }
        });
    }
  }
}
