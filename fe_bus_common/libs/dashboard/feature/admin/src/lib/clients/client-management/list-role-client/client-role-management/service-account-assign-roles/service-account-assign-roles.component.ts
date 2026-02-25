import {ChangeDetectorRef, Component, Inject, OnInit, ViewChild} from '@angular/core';
import {TableFlexComponent} from 'table-flex';
import {SelectionModel} from '@angular/cdk/collections';
import {MatAccordion} from '@angular/material/expansion';
import {ClientRoleService, GroupsService, Role, RolesService} from 'admin/data-access';
import {Columns, OptionTable, ToastService} from '@mfe/service-common';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from '@angular/material/dialog';

@Component({
  selector: 'lib-service-account-assign-roles-to-group',
  templateUrl: './service-account-assign-roles.component.html',
  styleUrls: ['./service-account-assign-roles.component.scss'],
})
export class ServiceAccountAssignRolesComponent implements OnInit {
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
    private clientRoleService: ClientRoleService,
    private groupService: GroupsService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private dialogRef: MatDialogRef<ServiceAccountAssignRolesComponent>,
    private dialog: MatDialog,
    @Inject(MAT_DIALOG_DATA) public data: any) {
  }


  ngOnInit(): void {
    this.getData();
  }


  getData() {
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
      this.assignServiceAccountRoles(this.data?.id, roleNames);
    }
  }

  assignServiceAccountRoles(clientId: string, roleNames: string[]) {
    this.clientRoleService.assignServiceAccountRoles(clientId, roleNames).subscribe({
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
