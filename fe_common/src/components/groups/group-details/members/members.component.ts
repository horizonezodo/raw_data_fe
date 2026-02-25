import { ChangeDetectorRef, Component, inject, Input, OnInit, ViewChild } from '@angular/core';
import { MatAccordion } from '@angular/material/expansion';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { FormArray, FormBuilder } from '@angular/forms';
import { GroupDetailsComponent } from '../group-details.component';
import { AddMembersComponent } from './add-members/add-members.component';
import {
  ColumnsTbfeConfig,
  ConfirmDialogComponent,
  HeaderButtonConfig,
  MODAL_SIZE,
  TbFeComponent,
  TbfeConfig,
  ToastService,
} from '@epas/core';
import { GroupsService } from '@/services/groups.service';
import { User } from '@/interfaces/user.interface';

@Component({
  selector: 'app-members',
  imports: [TbFeComponent],
  templateUrl: './members.component.html',
  styleUrls: ['./members.component.scss'],
})
export class MembersComponent implements OnInit {
  private readonly groupService = inject(GroupsService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<GroupDetailsComponent>);

  @ViewChild(MatAccordion) accordion!: MatAccordion;
  @Input() id!: string;
  @Input() isView!: boolean;
  @Input() isAdd?: boolean;
  @Input() isEdit?: boolean;
  @Input() userFromArray!: FormArray;
  isLoading = true;
  userData: User[] = [];
  listSelected: User[] = [];
  idsUserAdd: string[] = [];
  idsUserDelete: string[] = [];
  pageIndex = 0;
  pageSize = 10;
  searchTerm = '';
  totalElements = 0;
  title = 'Danh sách thành viên';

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
    { key: 'enabledText', label: 'Trạng thái' },
  ];

  headerButtons: HeaderButtonConfig[] = [
    {
      key: 'add',
      label: 'Thêm mới',
      customType: 'add',
      onClick: () => this.addMember(),
    },
    {
      key: 'delete',
      label: 'Xóa',
      customType: 'delete',
      onClick: () => this.removeMember(),
    },
  ];

  ngOnInit(): void {
    this.userData = this.userFromArray.value.map((user: User) => ({
      ...user,
      enabledText: user.enabled ? 'Đang hoạt động' : 'Dừng hoạt động',
    }));
    this.isLoading = false;
    this.totalElements = this.userFromArray.length;
    if (this.isView) {
      this.headerButtons = [];
    }
  }

  getData() {
    if (this.id) {
      this.groupService.listUserByGroup(this.id).subscribe({
        next: (res: { data: User[] }) => {
          this.userData = res.data.map((user) => ({
            ...user,
            enabledText: user.enabled ? 'Đang hoạt động' : 'Dừng hoạt động',
          }));
          this.totalElements = this.userData.length;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.isLoading = false;
          this.toastService.showError('Lỗi lấy dữ liệu thành viên', 'Lỗi');
        },
      });
    }
  }

  addMember() {
    const newData = {
      id: this.id,
      users: this.userData,
    };
    const dialogRef = this.dialog.open(AddMembersComponent, {
      data: newData,
      ...MODAL_SIZE.LARGE,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: User[] | undefined) => {
        if (res) {
          this.userData = this.userData.concat(
            res.map((user) => ({
              ...user,
              enabledText: user.enabled ? 'Đang hoạt động' : 'Dừng hoạt động',
            })),
          );
          for (const dto of res) {
            this.userFromArray.push(this.fb.group(dto));
          }

          this.totalElements = this.userFromArray.length;
          this.cdr.detectChanges();
        }
      },
    });
  }

  removeMember() {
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

  openConfirmDeleteAll(data: User[]) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: data,
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: boolean | undefined) => {
        if (res) {
          const idsToDelete = data.map((o: User) => o.id);
          for (const id of idsToDelete) {
            const indexInUserData = this.userData.findIndex(
              (item) => item.id === id,
            );
            if (indexInUserData !== -1) {
              this.userData.splice(indexInUserData, 1);
              this.userFromArray.removeAt(indexInUserData);
            }
            this.userData = [...this.userData];
            this.cdr.detectChanges();
          }
        }
      },
    });
  }
}
