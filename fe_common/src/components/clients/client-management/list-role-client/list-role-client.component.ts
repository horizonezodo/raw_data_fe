import { ChangeDetectorRef, Component, inject, Input, OnInit, ViewChild } from '@angular/core';
import { MatAccordion } from '@angular/material/expansion';
import { ClientRole } from '@/interfaces/client.interface';

import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';

import { ServiceAccountAssignRolesComponent } from './client-role-management/service-account-assign-roles/service-account-assign-roles.component';

import { CommonModule } from '@angular/common';
import {
  ActionTbfeConfig,
  ColumnsTbfeConfig,
  ConfirmDialogComponent,
  HeaderButtonConfig,
  MODAL_SIZE,
  TbFeComponent,
  TbfeConfig,
  ToastService,
} from '@epas/core';
import { ClientRoleService } from '@/services/client-role.service';
import { Role } from '@/interfaces/role.interface';

@Component({
  selector: 'app-list-role-client',
  templateUrl: './list-role-client.component.html',
  styleUrls: ['./list-role-client.component.scss'],
  imports: [TbFeComponent, CommonModule],
})
export class ListRoleClientComponent implements OnInit {
  @ViewChild(MatAccordion) accordion!: MatAccordion;
  @Input() id!: string;
  @Input() isServiceAccount!: boolean;
  title = 'Role';
  subtitle = 'Danh sách Role Mapping';
  isLoading = true;
  roleData: ClientRole[] = [];
  listSelected: ClientRole[] = [];

  options: TbfeConfig = {
    select: true,
    sort: true,
    paginator: true,
    selectedOne: false,
    add: false,
    downloadExcel: true,
    search: true,
    viewColumn: true,
    showHeader: true,
  };

  headerButtons: HeaderButtonConfig[] = [
    {
      key: 'assign',
      label: 'Assign role',
      customType: 'add',
      onClick: () => this.assign(),
    },

    {
      key: 'unAssign',
      label: 'Un Assign',
      customType: 'cancel',
      onClick: () => this.unAssign(),
    },
  ];

  action: ActionTbfeConfig[] = [
    {
      type: 'delete',
      onClick: (row: ClientRole) => this.openConfirmDelete(row),
    },
  ];

  columns: ColumnsTbfeConfig[] = [
    {
      key: 'name',
      label: 'Tên quyền',
    },
    { key: 'description', label: 'Mô tả' },
  ];

  private readonly clientRoleService = inject(ClientRoleService);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialog = inject(MatDialog);

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    if (this.id && this.isServiceAccount) {
      this.clientRoleService.getServiceAccountRoles(this.id).subscribe({
        next: (res: any) => {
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
  }

  roleView(row: ClientRole) {
    const currentUrl = this.router.url;
    const route = `${currentUrl}/${row.name}`;
    this.router.navigate([route]);
  }

  assign() {
    const dialogRef = this.dialog.open(ServiceAccountAssignRolesComponent, {
      data: {
        roles: this.roleData,
        id: this.id,
      },
      ...MODAL_SIZE.FULL_SCREEN,
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.getData();
        }
      },
    });
  }

  openConfirmDelete(row: ClientRole) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteData(row);
        }
      },
    });
  }

  selectedChange(rows: any) {
    this.listSelected = rows;
  }

  unAssign() {
    this.openConfirmDeleteAll(this.listSelected);
  }

  openConfirmDeleteAll(obj: any) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: obj.length,
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          const roleNames: string[] = obj?.map((row: Role) => row.name) || [];
          this.clientRoleService.unAssignServiceAccountRoles(this.id, roleNames).subscribe({
            next: () => {
              this.getData();
              this.toastService.showSuccess('UnAssign role thành công', 'Success');
            },
            error: () => {
              this.toastService.showError('UnAssign role thất bại', 'Error');
            },
          });
        }
      },
    });
  }

  deleteData(row: ClientRole) {
    if (this.id) {
      this.clientRoleService.unAssignServiceAccountRoles(this.id, [row.name]).subscribe({
        next: () => {
          this.getData();
          this.toastService.showSuccess('UnAssign role thành công', 'Success');
        },
        error: () => {
          this.toastService.showError('UnAssign role thất bại', 'Errors');
        },
      });
    }
  }
}
