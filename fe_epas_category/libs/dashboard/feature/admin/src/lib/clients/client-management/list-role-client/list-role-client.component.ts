import {ChangeDetectorRef, Component, Input, OnInit, ViewChild} from '@angular/core';
import {MatAccordion} from '@angular/material/expansion';
import {ClientRole, ClientRoleService, Role} from 'admin/data-access';
import {Columns, OptionTable, ToastService} from '@mfe/service-common';
import {Router} from '@angular/router';
import {MatDialog} from '@angular/material/dialog';
import {MODAL_SIZE} from 'regex';
import {ConfirmDialogComponent} from 'confirm-dialog';
import {
  ServiceAccountAssignRolesComponent
} from "./client-role-management/service-account-assign-roles/service-account-assign-roles.component";


@Component({
  selector: 'lib-list-role-client',
  templateUrl: './list-role-client.component.html',
  styleUrls: ['./list-role-client.component.scss'],
})
export class ListRoleClientComponent implements OnInit {

  @ViewChild(MatAccordion) accordion: MatAccordion;
  @Input() id: string;
  @Input() isServiceAccount: boolean;
  title = "Role"
  subtitle = "Danh sách Role Mapping"

  isLoading = true;
  roleData: ClientRole[] = [];
  options: OptionTable =
    {
      sort: true,
      paginator: true,
      selectAll: true,
      selectOne: false,
      add: true,
      download: false,
      deleteAll: true,
      search:true,
      action: [
        {
          icon: 'delete',
          color: 'warn',
          onClick: (row: ClientRole) => this.openConfirmDelete(row)
        }
      ]
    };

  columns: Columns[] =

    [
      {name: 'name', label: 'Tên Role', type: 'link', onClick: (row: ClientRole) => this.roleView(row)},
      {name: 'description', label: 'Mô tả'},
    ];


  constructor(
    private clientRoleService: ClientRoleService,
    private router: Router,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog) {
  }

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    if (this.id && this.isServiceAccount) {
      this.clientRoleService.getServiceAccountRoles(this.id).subscribe({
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

  async roleView(row: ClientRole) {
    const currentUrl = this.router.url;
    const route = `${currentUrl}/${row.name}`;
    await this.router.navigate([route]);
  }

  assign() {
    const sizeModal = MODAL_SIZE.FULL_SCREEN;
    const dialogRef = this.dialog.open(ServiceAccountAssignRolesComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
      maxWidth: sizeModal.maxWidth,
      data: {
        roles: this.roleData,
        id: this.id
      }
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.getData();
        }
      }
    });
  }

  openConfirmDelete(row: ClientRole) {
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
          this.clientRoleService.unAssignServiceAccountRoles(this.id, roleNames).subscribe({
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



  deleteData(row: ClientRole) {
    if (this.id) {
      this.clientRoleService.unAssignServiceAccountRoles(this.id, [row.name])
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
}
