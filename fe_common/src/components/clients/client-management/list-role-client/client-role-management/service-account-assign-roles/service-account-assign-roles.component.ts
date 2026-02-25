import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { CommonModule } from '@angular/common';
import {
  BtnComponent,
  ColumnsTbfeConfig,
  TbFeComponent,
  TbfeConfig,
  ToastService,
} from '@epas/core';
import { RolesService } from '@/services/roles.service';
import { Role, RoleTable } from '@/interfaces/role.interface';
import { ClientRoleService } from '@/services/client-role.service';

@Component({
  selector: 'app-service-account-assign-roles-to-group',
  imports: [TbFeComponent, BtnComponent, CommonModule],
  templateUrl: './service-account-assign-roles.component.html',
  styleUrls: ['./service-account-assign-roles.component.scss'],
})
export class ServiceAccountAssignRolesComponent implements OnInit {
  private readonly roleService = inject(RolesService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly clientRoleService: ClientRoleService = inject(ClientRoleService);
  private readonly dialogRef = inject(MatDialogRef<ServiceAccountAssignRolesComponent>);
  public data = inject(MAT_DIALOG_DATA) as { id: string; roles: Role[] };

  isLoading = true;
  roleData: Role[] = [];
  roleTableData: RoleTable[] = [];
  selectedRows: Role[] = [];
  currentPage = 0;
  pageSize = 10;
  totalItems = 0;

  tbConfig: TbfeConfig = {
    select: true,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: false,
    search: true,
    stt: true,
    emitOnSortChange: false,
    showHeader: true,
  };

  columns: ColumnsTbfeConfig[] = [
    { key: 'name', label: 'Tên quyền' },
    { key: 'description', label: 'Mô tả' },
  ];

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.roleService.findAll().subscribe({
      next: (res: { data: Role[] }) => {
        this.roleData = res.data.filter((item) => !this.data.roles.some((d) => d.id === item.id));
        this.roleTableData = this.roleData.map((item) => ({
          name: item.name,
          description: item.description,
        }));
        this.totalItems = this.roleData.length;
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

  onSelectedChange(rows: any) {
    this.selectedRows = rows;
  }

  assign() {
    if (this.selectedRows.length > 0) {
      const roleNames: string[] = this.selectedRows.map((row) => row.name);
      this.assignServiceAccountRoles(this.data.id, roleNames);
    }
  }

  assignServiceAccountRoles(clientId: string, roleNames: string[]) {
    this.clientRoleService.assignServiceAccountRoles(clientId, roleNames).subscribe({
      next: () => {
        this.toastService.showSuccess('Assign role thành công', 'Success');
        this.closeModal();
      },
      error: () => {
        this.toastService.showError('Assign role thất bại', 'Error');
      },
    });
  }

  closeModal() {
    this.dialogRef.close(true);
  }
}
