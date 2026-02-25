import { ChangeDetectorRef, Component, Input, OnInit, ViewChild } from '@angular/core';
import { MatAccordion } from '@angular/material/expansion';
import { Group, GroupsService, Users } from 'admin/data-access';
import { Columns, OptionTable, ToastService } from '@mfe/service-common';
import { MODAL_SIZE } from 'regex';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { MatDialog } from '@angular/material/dialog';
import { AddMembersComponent } from './add-members/add-members.component';
import { Location } from '@angular/common';

@Component({
  selector: 'lib-members',
  templateUrl: './members.component.html',
  styleUrls: ['./members.component.scss']
})
export class MembersComponent implements OnInit {

  @ViewChild(MatAccordion) accordion: MatAccordion;
  @Input() id: string;
  isLoading = true;
  userData: Users[] = [];
  options: OptionTable =
    {
      sort: true,
      paginator: true,
      selectAll: true,
      selectOne: false,
      add: true,
      download: false,
      deleteAll: true,
      search: true
    };

  columns: Columns[] =
    [
      { name: 'username', label: 'User name' },
      { name: 'email', label: 'Email' },
      { name: 'firstName', label: 'First name' },
      { name: 'lastName', label: 'Last name' }
    ];


  constructor(
    private groupService: GroupsService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog,
    private location: Location) {
  }

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    if (this.id) {
      this.groupService.listUserByGroup(this.id).subscribe({
        next: (res) => {
          this.userData = res.data;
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

  }

  addMember() {
    const newData = {
      id: this.id,
      users: this.userData
    };
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(AddMembersComponent, {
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
    this.openConfirmDeleteAll(roles);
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
          this.groupService.leaveMembersToGroup(this.id, groupIds).subscribe({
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

  onBack() {
    this.location.back();
  }
}
