import { User } from '@/interfaces/user.interface';
import { UserService } from '@/services/user.service';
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
  selector: 'app-add-members',
  imports: [BtnComponent, TbFeComponent],
  templateUrl: './add-members.component.html',
  styleUrls: ['./add-members.component.scss'],
})
export class AddMembersComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly dialogRef = inject(MatDialogRef<AddMembersComponent>);
  public data = inject(MAT_DIALOG_DATA) as {
    id?: string;
    users?: User[];
  };

  pageIndex = 0;
  pageSize = 10;
  searchTerm = '';
  totalElements = 0;
  title = 'Thêm thành viên';
  isLoading = false;
  dataParent: User[] = [];
  dataTable: User[] = [];
  dataSelected: User[] = [];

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
    { key: 'username', label: 'Mã người dùng' },
    { key: 'lastName', label: 'Tên người dùng' },
    { key: 'email', label: 'Email' },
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
    if (this.data.users) {
      this.dataParent = this.data.users;
    }
  }

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.isLoading = true;
    this.userService.getAll().subscribe({
      next: (res: { data: User[] }) => {
        this.dataTable = res.data;

        // Map các ID từ dataParent để dễ kiểm tra
        const parentIds = new Set(this.dataParent.map((parent) => parent.id));

        // Loại bỏ các dòng trong dataTable có ID nằm trong parentIds
        this.dataTable = this.dataTable.filter((user) => !parentIds.has(user.id));

        this.totalElements = this.dataTable.length;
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
