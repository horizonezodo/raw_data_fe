import { Role } from '@/interfaces/role.interface';
import { RolesService } from '@/services/roles.service';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  BtnComponent,
  ColumnsTbbeConfig,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  ToastService,
} from '@epas/core';

@Component({
  selector: 'app-list-role-assign',
  imports: [TbBeComponent, BtnComponent],
  templateUrl: './list-role-assign.component.html',
  styleUrls: ['./list-role-assign.component.scss'],
})
export class ListRoleAssignComponent implements OnInit {
  private readonly roleService = inject(RolesService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialogRef = inject(MatDialogRef<ListRoleAssignComponent>);

  isLoading = true;
  roleData: Role[] = [];
  outputData: Role[] = [];
  tmpData: Role[] = [];
  selectedRows: Role[] = [];
  totalItems = 0;
  currentPage = 0;
  pageSize = 10;

  tbConfig: TbbeConfig = {
    select: true,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: false,
    search: true,
    stt: true,
    emitOnSortChange: false,
    showHeader: false,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'name', label: 'Tên quyền' },
    { key: 'description', label: 'Mô tả' },
  ];

  public data = inject(MAT_DIALOG_DATA) as { roles: Role[] };

  ngOnInit(): void {
    this.getRealmRoles();
  }

  getRealmRoles() {
    this.roleService.findAll().subscribe({
      next: (res: { data: Role[] }) => {
        this.roleData = res.data.filter(
          (item) => !this.data.roles.some((d: Role) => d.id === item.id),
        );
        this.tmpData = this.roleData;
        this.totalItems = this.tmpData.length;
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

  assign() {
    this.outputData = this.selectedRows;
    this.dialogRef.close(this.outputData);
  }

  onSearchChanged(event: SearchChangedEvent) {
    const keyword = event.searchTerm || '';
    if (keyword === '') {
      this.roleData = this.tmpData;
      this.totalItems = this.tmpData.length;
    } else {
      const filteredData = this.tmpData.filter((role) => {
        const roleName = role.name?.toLowerCase() || '';
        const roleDes = role.description?.toLowerCase() || '';
        return roleName.includes(keyword.toLowerCase()) || roleDes.includes(keyword.toLowerCase());
      });
      this.roleData = filteredData;
      this.totalItems = filteredData.length;
    }
    this.currentPage = 0;
    this.cdr.detectChanges();
  }

  onSelectedChange(rows: Role[]) {
    this.selectedRows = rows;
  }

  closeModal() {
    this.dialogRef.close(true);
  }
}
