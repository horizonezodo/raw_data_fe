import { ChangeDetectorRef, Component, Input, OnInit, ViewChild } from '@angular/core';
import { MatAccordion } from '@angular/material/expansion';
import { Role, UserService } from 'admin/data-access';
import { Columns, OptionTable, ToastService } from '@mfe/service-common';
import { MatDialog } from '@angular/material/dialog';
import { MODAL_SIZE } from 'regex';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { ListRoleAssignComponent } from './list-role-assign/list-role-assign.component';
import { Location } from '@angular/common';
import { stubTrue } from 'lodash';

@Component({
  selector: 'lib-role-mapping-to-user',
  templateUrl: './role-mapping.component.html',
  styleUrls: ['./role-mapping.component.scss']
})
export class RoleMappingComponent implements OnInit {
  @ViewChild(MatAccordion) accordion: MatAccordion;
  @Input() id!: string;
  @Input() action: string;
  isLoading = true;
  roleData: Role[] = [];
  options: OptionTable

  columns: Columns[] =
    [
      { name: 'name', label: 'Tên quyền' },
      { name: 'description', label: 'Mô tả' },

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
      this.options =
      {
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
    if (this.id) {
      this.userService.listRolesByUser(this.id).subscribe({
        next: (res) => {
          this.roleData = res.data;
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


  assign() {
    const newData = {
      id: this.id,
      roles: this.roleData
    };
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(ListRoleAssignComponent, {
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

  unAssign(roles: any) {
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
          const roleNames: string[] = obj?.rows.map((row: Role) => row.name) || [];
          this.userService.unAssignRoles(this.id, roleNames).subscribe({
            next: () => {
              this.getData();
              this.toastService.showSuccess('UnAssign role thành công', 'Success');

            },
            error: () => {
              this.toastService.showError('UnAssign role thất bại', 'Error');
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


  deleteData(row: Role) {
    const roles = [row.name];
    if (row.id) {
      this.userService.unAssignRoles(this.id, roles)
        .subscribe({
          next: () => {
            this.getData();
            this.toastService.showSuccess('UnAssign role thành công', 'Success');
          },
          error: () => {
            this.toastService.showError('UnAssign role thất bại', 'Errors');
          }
        });
    }
  }

  onBack() {
    this.location.back();
  }

}
