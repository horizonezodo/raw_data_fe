import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { MatAccordion } from '@angular/material/expansion';
import { Role, RolesService } from 'admin/data-access';
import { Columns, OptionTable, ToastService } from '@mfe/service-common';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MODAL_SIZE } from 'regex';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { FormRoleComponent } from '../role-management/form-role/form-role.component';

@Component({
  selector: 'lib-list-role',
  templateUrl: './list-role.component.html',
  styleUrls: ['./list-role.component.scss'],
})
export class ListRoleComponent implements OnInit {
  @ViewChild(MatAccordion) accordion: MatAccordion;
  title = 'Role';
  subtitle = 'Danh sách Role';
  isLoading = true;
  roleData: Role[] = [];
  options: OptionTable = {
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
        onClick: (row: Role) => this.openConfirmDelete(row),
      },
      {
        icon: 'visibility',
        color: 'primary',
        onClick: (row: Role) => this.roleView(row, 'view'),
      },
      {
        icon: 'edit',
        color: 'accent',
        onClick: (row: Role) => this.roleView(row, 'edit'),
      },
    ],
  };

  columns: Columns[] = [
    {
      name: 'name',
      label: 'Tên Role',
    },
    { name: 'description', label: 'Mô tả' },
  ];

  constructor(
    private roleService: RolesService,
    private router: Router,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.roleService.findAll().subscribe({
      next: (res) => {
        this.roleData = res.data;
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

  async roleView(row: Role, mode: string) {
    const currentUrl = this.router.url;
    const route = `${currentUrl}/${row.name}`;
    await this.router.navigate([route], {
      queryParams: { mode: mode }, // Ví dụ: 'view'
    });
  }

  onAdd() {
    const sizeModal = MODAL_SIZE.MEDIUM;
    const dialogRef = this.dialog.open(FormRoleComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
      minWidth: sizeModal.minWidth,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.getData();
        }
      },
    });
  }

  openConfirmDelete(row: Role) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteData(row);
        }
      },
    });
  }

  deleteData(row: Role) {
    if (row.id) {
      this.roleService.delete(row.name).subscribe({
        next: () => {
          this.getData();
          this.toastService.showSuccess('Xóa role thành công', 'Success');
        },
        error: () => {
          this.toastService.showError('Xóa role thất bại', 'Errors');
        },
      });
    }
  }
}
