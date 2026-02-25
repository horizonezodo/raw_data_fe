import { ChangeDetectorRef, Component, inject, Input, OnInit, ViewChild } from '@angular/core';
import { MatAccordion } from '@angular/material/expansion';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { FormArray, FormBuilder } from '@angular/forms';

import { UsersDetailsComponent } from '../users-details.component';
import { ListAddGroupComponent } from './list-add-group/list-add-group.component';
import {
  ColumnsTbfeConfig,
  ConfirmDialogComponent,
  HeaderButtonConfig,
  MODAL_SIZE,
  TbFeComponent,
  TbfeConfig,
  ToastService,
} from '@epas/core';
import { UserService } from '@/services/user.service';
import { Group } from '@/interfaces/group.interface';

@Component({
  selector: 'app-groups',
  imports: [TbFeComponent],
  templateUrl: './groups.component.html',
  styleUrls: ['./groups.component.scss'],
})
export class GroupsComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<UsersDetailsComponent>);

  @ViewChild(MatAccordion) accordion!: MatAccordion;
  @Input() userId!: string;
  @Input() isView!: boolean;
  @Input() isAdd?: boolean;
  @Input() isEdit?: boolean;
  @Input() GroupFormArray!: FormArray;
  isLoading = true;
  groupData: Group[] = [];
  listSelected: Group[] = [];
  idsGroupAdd: string[] = [];
  idsGroupDelete: string[] = [];
  pageIndex = 0;
  pageSize = 10;
  searchTerm = '';
  totalElements = 0;
  title = 'Danh sách nhóm người dùng';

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
      label: 'Thêm mới',
      customType: 'add',
      onClick: () => this.joinGroup(),
    },
    {
      key: 'delete',
      label: 'Xóa',
      customType: 'delete',
      onClick: () => this.leaveGroup(),
    },
  ];

  ngOnInit(): void {
    this.groupData = this.GroupFormArray.value;
    this.isLoading = false;
    this.totalElements = this.GroupFormArray.length;
    if (this.isView) {
      this.headerButtons = [];
    }
  }

  getData() {
    this.userService.listGroupsByUser(this.userId).subscribe({
      next: (res: { data: Group[] }) => {
        this.groupData = res.data;
        this.totalElements = this.groupData.length;

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.toastService.showError('Lỗi lấy dữ liệu nhóm người dùng', 'Lỗi');
      },
    });
  }

  joinGroup() {
    const newData = {
      id: this.userId,
      groups: this.groupData,
    };
    const dialogRef = this.dialog.open(ListAddGroupComponent, {
      data: newData,
      ...MODAL_SIZE.LARGE,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: Group[] | undefined) => {
        if (res) {
          this.groupData = this.groupData.concat(res);
          for (const dto of res) {
            this.GroupFormArray.push(this.fb.group(dto));
          }

          this.totalElements = this.GroupFormArray.length;
          this.cdr.detectChanges();
        }
      },
    });
  }

  leaveGroup() {
    this.openConfirmDeleteAll(this.listSelected);
  }

  onSelectedChange(rows: any) {
    this.listSelected = rows;
  }

  closeModal(ok: boolean) {
    this.dialogRef.close(ok);
  }

  saveData() {
    // Method intentionally left empty
  }

  openConfirmDeleteAll(data: Group[]) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
      data: data,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: boolean | undefined) => {
        if (res) {
          const idsToDelete = data.map((o: Group) => o.id);
          for (const id of idsToDelete) {
            const indexInUserData = this.groupData.findIndex(
              (item) => item.id === id,
            );
            if (indexInUserData !== -1) {
              this.groupData.splice(indexInUserData, 1);
              this.GroupFormArray.removeAt(indexInUserData);
            }
            this.groupData = [...this.groupData];
            this.cdr.detectChanges();
          }
        }
      },
    });
  }
}
