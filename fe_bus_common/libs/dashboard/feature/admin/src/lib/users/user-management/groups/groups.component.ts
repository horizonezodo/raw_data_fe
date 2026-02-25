import { ChangeDetectorRef, Component, Input, OnInit, ViewChild } from '@angular/core';
import { MatAccordion } from '@angular/material/expansion';
import { Group, Role, UserService } from 'admin/data-access';
import { Columns, OptionTable, ToastService } from '@mfe/service-common';
import { MatDialog } from '@angular/material/dialog';
import { MODAL_SIZE } from 'regex';
import { ListRoleAssignComponent } from '../role-mapping/list-role-assign/list-role-assign.component';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { ListJoinGroupComponent } from './list-join-group/list-join-group.component';
import { Location } from '@angular/common';

@Component({
  selector: 'lib-groups',
  templateUrl: './groups.component.html',
  styleUrls: ['./groups.component.scss'],
})
export class GroupsComponent implements OnInit {
  @ViewChild(MatAccordion) accordion: MatAccordion;
  @Input() id!: string;
  @Input() action: string;
  isLoading = true;
  roleData: Role[] = [];
  groupData: Group[] = [];
  options: OptionTable

  columns: Columns[] =

    [
      { name: 'name', label: 'Tên nhóm người dùng' },
      { name: 'parent_name', label: 'Tên nhóm cấp cha' },
    ];


  constructor(
    private userService: UserService,

    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog,
    private location: Location) {
  }

  ngOnInit(): void {
    this.getData();
    if (this.action === 'view') {
      this.options = {
        sort: true,
        paginator: true,
        selectAll: true,
        selectOne: true,
        add: false,
        download: false,
        deleteAll: false,
        search: true,
      };
    } else {
      this.options = {
        sort: true,
        paginator: true,
        selectAll: true,
        selectOne: true,
        add: true,
        download: false,
        deleteAll: true,
        search: true,
      };
    }
  }

  getData() {
    this.userService.listGroupsByUser(this.id).subscribe({
      next: (res) => {
        this.groupData = res.data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
        this.toastService.showError('Lỗi lấy dữ liệu', 'Error');
      }
    });
  }


  joinGroup() {
    const newData = {
      id: this.id,
      groups: this.groupData
    }
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(ListJoinGroupComponent, {
      data: newData,
      width: sizeModal.width,
      height: sizeModal.height,
      minWidth: sizeModal.minWidth
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.getData();
        }
      }
    });

  }

  leaveGroup(roles: any) {
    this.openConfirmDeleteAll(roles)
  }



  openConfirmDeleteAll(obj: any) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
      data: obj.length
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          const groupIds = obj?.rows.map((row: Group) => row?.id) || [];
          this.userService.leaveGroup(this.id, groupIds).subscribe({
            next: () => {
              this.getData();
              this.toastService.showSuccess('Leave group thành công', 'Success');

            },
            error: () => {
              this.toastService.showError('Leave group thất bại', 'Error');
            }
          });
        }
      }
    });
  }



  openConfirmDelete(row: Role) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteData(row);
        }
      }
    });
  };


  deleteData(row: Group) {
    const groupId = row?.id ? [row.id] : null;
    if (groupId) {
      this.userService.leaveGroup(this.id, groupId)
        .subscribe({
          next: () => {
            this.getData();
            this.toastService.showSuccess('Leave group thành công', 'Success');
          },
          error: () => {
            this.toastService.showError('Leave group thất bại', 'Errors');
          }
        });
    }
  }

  onBack() {
    this.location.back();
  }
}
