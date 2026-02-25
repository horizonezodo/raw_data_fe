import { ChangeDetectorRef, Component, Inject, OnInit, ViewChild } from '@angular/core';
import { MatAccordion } from '@angular/material/expansion';
import { Group, GroupsService, UserService } from 'admin/data-access';
import { Columns, OptionTable, ToastService } from '@mfe/service-common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { SelectionModel } from '@angular/cdk/collections';
import { TableFlexComponent } from 'table-flex';


@Component({
  selector: 'lib-list-join-group',
  templateUrl: './list-join-group.component.html',
  styleUrls: ['./list-join-group.component.scss']
})
export class ListJoinGroupComponent implements OnInit {
  @ViewChild(TableFlexComponent) tableFlex: TableFlexComponent;

  selection = new SelectionModel<any>(true, []);
  @ViewChild(MatAccordion) accordion: MatAccordion;
  username: string;
  isLoading = true;
  groupData: Group[] = [];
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
      { name: 'name', label: 'Tên Group' },
    ];


  constructor(
    private groupService: GroupsService,
    private userService: UserService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private dialogRef: MatDialogRef<ListJoinGroupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any) {
  }

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.groupService.findAll().subscribe({
      next: (res) => {
        this.groupData = res.data.filter(item =>
          !this.data.groups.some((d: { id: string }) => d.id === item.id));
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


  Join() {
    if (this.tableFlex) {
      const selectedRows = this.tableFlex.getSelectedRows();
      const groupIds = selectedRows.map(row => row.id);
      this.userService.joinGroup(this.data?.id, groupIds).subscribe({
        next: () => {
          this.toastService.showSuccess('Join group thành công', 'Success');
          this.closeModal();
        },
        error: () => {
          this.toastService.showError('Join group thất bại', 'Error');
        }
      });
    }
  }


  closeModal() {
    this.dialogRef.close(true);
  }


}
