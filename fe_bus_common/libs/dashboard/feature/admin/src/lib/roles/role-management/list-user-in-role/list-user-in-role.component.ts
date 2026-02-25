import { ChangeDetectorRef, Component, Input, OnInit, ViewChild } from '@angular/core';
import { MatAccordion } from '@angular/material/expansion';
import { RolesService, Users } from 'admin/data-access';
import { Columns, OptionTable, ToastService } from '@mfe/service-common';
import { Location } from '@angular/common';

@Component({
  selector: 'lib-list-user-in-role',
  templateUrl: './list-user-in-role.component.html',
  styleUrls: ['./list-user-in-role.component.scss'],
})
export class ListUserInRoleComponent implements OnInit{
  @ViewChild(MatAccordion) accordion: MatAccordion;
  @Input() name: string;
  isLoading = true;
  userData: Users[] = [];
  options: OptionTable =
    {
      sort: true,
      paginator: true,
      selectAll: false,
      selectOne: false,
      add: false,
      download: false,
      deleteAll: false,
      search: true,
    };

  columns: Columns[] =
    [
      { name: 'username', label: 'User name'},
      { name: 'email', label: 'Email' },
      { name: 'firstName', label: 'First name' },
      { name: 'lastName', label: 'Last name' }
    ];


  constructor(
    private roleService: RolesService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private location: Location) {
  }

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    if (this.name) {
      this.roleService.listUserByRole(this.name).subscribe({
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

  onBack() {
    this.location.back();
  }

}
