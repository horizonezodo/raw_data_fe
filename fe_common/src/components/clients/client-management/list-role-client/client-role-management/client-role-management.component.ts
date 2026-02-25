import { Component, Input } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { ClientRoleDetailComponent } from './client-role-detail/client-role-detail.component';
import { ListUserInClientRoleComponent } from './list-user-in-client-role/list-user-in-client-role.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-role-management',
  templateUrl: './client-role-management.component.html',
  styleUrls: ['./client-role-management.component.scss'],
  imports: [MatTabsModule, CommonModule, ClientRoleDetailComponent, ListUserInClientRoleComponent],
})
export class ClientRoleManagementComponent {
  @Input() id!: string;
  @Input() name!: string;
}
