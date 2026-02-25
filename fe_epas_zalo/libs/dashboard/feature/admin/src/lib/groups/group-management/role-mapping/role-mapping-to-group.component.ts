import {ChangeDetectorRef, Component, Input, OnInit, ViewChild} from '@angular/core';
import {MatAccordion} from '@angular/material/expansion';
import {GroupsService, Role} from 'admin/data-access';
import {Columns, OptionTable, ToastService} from '@mfe/service-common';
import {MODAL_SIZE} from 'regex';
import {ConfirmDialogComponent} from 'confirm-dialog';
import {AssignRolesComponent} from './assign-roles/assign-roles.component';
import {MatDialog} from '@angular/material/dialog';
import {Location} from '@angular/common';

@Component({
  selector: 'lib-role-mapping-to-group',
  templateUrl: './role-mapping-to-group.component.html',
  styleUrls: ['./role-mapping-to-group.component.scss'],
})
export class RoleMappingToGroupComponent implements OnInit{
  @ViewChild(MatAccordion) accordion: MatAccordion;
  @Input() id: string;
  isLoading = true;
  roleData: Role[] = [];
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
      { name: 'name', label: 'Tên Role' },
      { name: 'description', label: 'Mô tả' },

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
    if(this.id) {
      this.groupService.listRolesByGroup(this.id).subscribe({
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

  assignRoles() {
    const newData = {
      id: this.id,
      roles: this.roleData
    }
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(AssignRolesComponent, {
      data:  newData ,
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

  unAssign(roles: any[]) {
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
          const roleNames = obj?.rows.map((row: Role) => row.name) || [];
          this.groupService.removeRolesToGroup(this.id, roleNames).subscribe({
            next: () => {
              this.getData();
              this.toastService.showSuccess('UnAssign roles thành công', 'Success');

            },
            error: () => {
              this.toastService.showError('UnAssign roles thất bại', 'Error');
            }
          });
        }
      }
    });
  }

  onBack() {
    this.location.back()
  }
}
