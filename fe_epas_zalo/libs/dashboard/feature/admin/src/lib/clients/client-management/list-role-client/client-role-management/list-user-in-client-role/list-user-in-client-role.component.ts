import {ChangeDetectorRef, Component, Input, OnInit, ViewChild} from '@angular/core';
import {MatAccordion} from '@angular/material/expansion';
import {ClientRoleService, Users} from 'admin/data-access';
import {Columns, OptionTable, ToastService} from '@mfe/service-common';
import {Location} from '@angular/common';

@Component({
  selector: 'lib-list-user-in-client-role',
  templateUrl: './list-user-in-client-role.component.html',
  styleUrls: ['./list-user-in-client-role.component.scss'],
})
export class ListUserInClientRoleComponent implements OnInit{
  @ViewChild(MatAccordion) accordion: MatAccordion;
  @Input() clientId: string;
  @Input() roleName: string;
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
    private clientRoleService: ClientRoleService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private location: Location) {
  }

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    if (this.clientId && this.roleName) {
      this.clientRoleService.listUserByRole(this.clientId, this.roleName).subscribe({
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
