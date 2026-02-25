import { ChangeDetectorRef, Component, Inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableFlexComponent } from 'table-flex';
import { SelectionModel } from '@angular/cdk/collections';
import { MatAccordion } from '@angular/material/expansion';
import { GroupsService, Users, UserService } from 'admin/data-access';
import { Columns, OptionTable, ToastService } from '@mfe/service-common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { ButtonFlexComponent } from 'button-flex';

@Component({
  selector: 'lib-add-members',
  standalone: true,
  imports: [CommonModule, ButtonFlexComponent, MatDialogModule, TableFlexComponent],
  templateUrl: './add-members.component.html',
  styleUrls: ['./add-members.component.scss'],
})
export class AddMembersComponent implements OnInit{
  @ViewChild(TableFlexComponent) tableFlex: TableFlexComponent;

  selection = new SelectionModel<any>(true, []);
  @ViewChild(MatAccordion) accordion: MatAccordion;
  isLoading = true;
  userData: Users[] = [];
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
      { name: 'username', label: 'User name'},
      { name: 'email', label: 'Email' },
      { name: 'firstName', label: 'First name' },
      { name: 'lastName', label: 'Last name' }
    ];


  constructor(
    private userService: UserService,
    private groupService: GroupsService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private dialogRef: MatDialogRef<AddMembersComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any) {
  }

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.userService.getAll().subscribe({
      next: (res) => {
        this.userData = res.data.filter(item =>
          !this.data.users.some((d: { id: string }) => d.id === item.id));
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


  addMembers() {
    if (this.tableFlex) {
      const selectedRows = this.tableFlex.getSelectedRows();
      const userIds = selectedRows.map(row => row.id);
      this.groupService.addMembersToGroup(this.data?.id, userIds).subscribe({
        next: () => {
          this.toastService.showSuccess('Add members thành công', 'Success');
          this.closeModal();
        },
        error: () => {
          this.toastService.showError('Add members thất bại', 'Error');
        }
      });
    }
  }


  closeModal() {
    this.dialogRef.close(true);
  }
}
