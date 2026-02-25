import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { RoleDetailsComponent } from './role-details/role-details.component';
import {
  Action,
  ActionTbfeConfig,
  BtnComponent,
  ColumnsTbfeConfig,
  ConfirmDialogComponent,
  MODAL_SIZE,
  TbFeComponent,
  TbfeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { RolesService } from '@/services/roles.service';
import { Role } from '@/interfaces/role.interface';

@Component({
  selector: 'app-roles',
  imports: [TitleFlexComponent, BtnComponent, TbFeComponent],
  templateUrl: './roles.component.html',
  styleUrl: './roles.component.scss',
})
export class RolesComponent implements OnInit {
  private readonly roleService = inject(RolesService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialog = inject(MatDialog);

  title = 'Quyền';
  subtitle = 'Danh sách Quyền';
  isLoading = true;
  roleData: Role[] = [];
  options: TbfeConfig = {
    sort: true,
    paginator: true,
    selectedOne: false,
    add: false,
    downloadExcel: false,
    search: true,
    viewColumn: true,
    showHeader: true,
  };
  action: ActionTbfeConfig[] = [
    {
      type: 'edit',
      onClick: (row: Role) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: Role) => this.openConfirmDelete(row),
    },
  ];

  columns: ColumnsTbfeConfig[] = [
    {
      key: 'name',
      label: 'Tên quyền',
    },
    { key: 'description', label: 'Mô tả' },
  ];

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.roleService.findAll().subscribe({
      next: (res: { data: Role[] }) => {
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

  addRole() {
    this.openModal(null, Action.ADD);
  }

  viewRole(row: any) {
    this.openModal(row, Action.VIEW);
  }

  openModal(data?: any, action?: Action) {
    const dialogRef = this.dialog.open(RoleDetailsComponent, {
      data: { data, action: action },
      ...MODAL_SIZE.MEDIUM,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: boolean) => {
        if (res) {
          this.getData();
        }
      },
    });
  }

  openConfirmDelete(row: Role) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: boolean) => {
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
