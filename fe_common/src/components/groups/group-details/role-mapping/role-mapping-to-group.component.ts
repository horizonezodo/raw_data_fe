import { Role } from '@/interfaces/role.interface';
import { ChangeDetectorRef, Component, inject, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import {
  ColumnsTbbeConfig,
  ConfirmDialogComponent,
  HeaderButtonConfig,
  MODAL_SIZE,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
} from '@epas/core';
import { AssignRolesComponent } from './assign-roles/assign-roles.component';

@Component({
  selector: 'app-role-mapping-to-group',
  imports: [TbBeComponent],
  templateUrl: './role-mapping-to-group.component.html',
  styleUrls: ['./role-mapping-to-group.component.scss'],
})
export class RoleMappingToGroupComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(FormBuilder);

  @Input() id!: string;
  @Input() isView!: boolean;
  @Input() isAdd?: boolean;
  @Input() isEdit?: boolean;
  @Input() roleFormArray!: FormArray;

  isLoading = true;
  roleData: Role[] = [];
  tmpData: Role[] = [];
  totalItems = 0;
  currentPage = 0;
  pageSize = 10;

  get tbConfig(): TbbeConfig {
    return {
      select: true,
      sort: true,
      paginator: true,
      downloadExcel: false,
      viewColumn: false,
      search: true,
      stt: true,
      emitOnSortChange: false,
    };
  }

  columns: ColumnsTbbeConfig[] = [
    { key: 'name', label: 'Tên quyền' },
    { key: 'description', label: 'Mô tả' },
  ];

  headerButtons: HeaderButtonConfig[] = [
    {
      key: 'add',
      label: 'Thêm mới',
      customType: 'add',
      onClick: () => this.assign(),
    },
    {
      key: 'delete',
      label: 'Xóa',
      customType: 'delete',
      onClick: (row: Role) => this.unAssign([row]),
    },
  ];

  ngOnInit(): void {
    this.getData();
    if (this.isView) {
      this.headerButtons = [];
    }
  }

  getData() {
    if (this.id) {
      this.roleData = this.roleFormArray.value;
      this.isLoading = false;
      this.tmpData = this.roleData;
      this.totalItems = this.roleFormArray.length;
      this.cdr.detectChanges();
    }
  }

  assign() {
    const newData = {
      id: this.id,
      roles: this.roleData,
    };
    const dialogRef = this.dialog.open(AssignRolesComponent, {
      data: newData,
      ...MODAL_SIZE.LARGE,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.roleData = this.roleData.concat(res);
          for (const dto of res) {
            this.roleFormArray.push(this.fb.group(dto));
          }
          this.tmpData = this.roleData;
          this.totalItems = this.roleFormArray.length;
          this.cdr.detectChanges();
        }
      },
    });
  }

  unAssign(roles: Role[]) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: roles,
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          const idsToDelete = roles.map((role) => role.id);
          for (const id of idsToDelete) {
            const indexInUserData = this.roleData.findIndex(
              (item) => item.id === id,
            );
            if (indexInUserData !== -1) {
              this.roleData.splice(indexInUserData, 1);
              this.roleFormArray.removeAt(indexInUserData);
            }
          }
          this.roleData = [...this.roleData];
          this.totalItems = this.roleFormArray.length;
          this.tmpData = this.roleData;
          this.cdr.detectChanges();
        }
      },
    });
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
    // Handle selected rows if needed
    if (rows.length > 0 && !this.isView) {
      // Could show bulk delete option
    }
  }
}
