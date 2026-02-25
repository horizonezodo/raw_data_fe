import {ChangeDetectorRef, Component, Inject, OnInit, ViewChild} from '@angular/core';
import {MatAccordion} from '@angular/material/expansion';
import {ClientRoleService, Role, RolesService, UserService} from 'admin/data-access';
import {Columns, OptionTable, ToastService} from '@mfe/service-common';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {SelectionModel} from '@angular/cdk/collections';
import {TableFlexComponent} from "table-flex";


@Component({
  selector: 'lib-list-role-assign',
  templateUrl: './list-role-assign.component.html',
  styleUrls: ['./list-role-assign.component.scss']
})
export class ListRoleAssignComponent implements OnInit {
  @ViewChild(TableFlexComponent) tableFlex: TableFlexComponent;

  selection = new SelectionModel<any>(true, []);
  @ViewChild(MatAccordion) accordion: MatAccordion;
  isLoading = true;
  roleData: Role[] = [];
  options: OptionTable =
    {
      sort: true,
      paginator: true,
      selectAll: true,
      selectOne: false,
      add: false,
      download: false,
      deleteAll: false,
      search: true
    };

  columns: Columns[] =
    [
      {name: 'name', label: 'Tên Role'},
      {name: 'description', label: 'Mô tả'}
    ];

  constructor(
    private roleService: RolesService,
    private userService: UserService,
    private clientRoleService: ClientRoleService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private dialogRef: MatDialogRef<ListRoleAssignComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any) {
  }

  ngOnInit(): void {
    this.getRealmRoles();
  }


  getRealmRoles() {
    this.roleService.findAll().subscribe({
      next: (res) => {
        this.roleData = res.data.filter(item =>
          !this.data.roles.some((d: { id: string }) => d.id === item.id));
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


  assign() {
    if (this.tableFlex) {
      const selectedRows: Role[] = this.tableFlex.getSelectedRows();
      const roleNames: string[] = selectedRows.map(row => row.name);
      this.addRealmRoleToUser(this.data?.id, roleNames);
    }
  }

  addRealmRoleToUser(userId: string, roleNames: string[]) {
    this.userService.assignRealmRoles(userId, roleNames).subscribe({
      next: () => {
        this.toastService.showSuccess('Assign role thành công', 'Success');
        this.closeModal();
      },
      error: () => {
        this.toastService.showError('Assign role thất bại', 'Error');
      }
    });
  }

  closeModal() {
    this.dialogRef.close(true);
  }

}
