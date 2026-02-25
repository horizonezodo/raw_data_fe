import { Group } from '@/interfaces/group.interface';
import { GroupsService } from '@/services/groups.service';
import { Component, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  BtnComponent,
  ColumnsTbfeConfig,
  HeaderButtonConfig,
  TbFeComponent,
  TbfeConfig,
} from '@epas/core';

@Component({
  selector: 'app-list-add-group',
  imports: [BtnComponent, TbFeComponent],
  templateUrl: './list-add-group.component.html',
  styleUrls: ['./list-add-group.component.scss'],
})
export class ListAddGroupComponent implements OnInit {
  private readonly groupService = inject(GroupsService);
  private readonly dialogRef = inject(MatDialogRef<ListAddGroupComponent>);
  public data = inject(MAT_DIALOG_DATA) as {
    userId?: string;
    groups?: Group[];
  };

  userId!: string;
  pageIndex = 0;
  pageSize = 10;
  searchTerm = '';
  totalElements = 0;
  title = 'Thêm nhóm người dùng';
  isLoading = false;
  dataParent: Group[] = [];
  dataTable: Group[] = [];
  dataSelected: Group[] = [];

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
    { key: 'name', label: 'Tên nhóm người dùng', width: '200px' },
    { key: 'parent_name', label: 'Tên nhóm người dùng cấp cha', width: '500px' },
  ];

  headerButtons: HeaderButtonConfig[] = [
    {
      key: 'add',
      label: 'Chọn',
      customType: 'add',
      onClick: () => this.onAdd(),
    },
  ];

  constructor() {
    if (this.data.userId) {
      this.userId = this.data.userId;
    }
    if (this.data.groups) {
      this.dataParent = this.data.groups;
    }
  }

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.isLoading = true;
    this.groupService.findAll().subscribe({
      next: (res: { data: Group[] }) => {
        this.dataTable = res.data;

        // Map các ID từ dataParent để dễ kiểm tra
        const parentIds = new Set(this.dataParent.map((parent) => parent.id));

        // Loại bỏ các dòng trong dataTable có ID nằm trong parentIds
        this.dataTable = this.dataTable.filter((group) => !parentIds.has(group.id));

        for (const group of this.dataTable) {
          if (group.parentId) {
            const parentGroup = this.dataTable.find(
              (item) => item.id === group.parentId,
            );
            if (parentGroup) {
              group.parentName = parentGroup.name;
            } else {
              group.parentName = '';
            }
          } else {
            group.parentName = '';
          }
        }

        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  onSelectedChange(rows: any) {
    this.dataSelected = rows;
  }

  closeModal() {
    this.dialogRef.close(false);
  }

  onAdd() {
    this.dialogRef.close(this.dataSelected);
  }
}
