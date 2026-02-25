import { Component, Input } from '@angular/core';

@Component({
  selector: 'lib-role-management',
  templateUrl: './client-role-management.component.html',
  styleUrls: ['./client-role-management.component.scss'],
})
export class ClientRoleManagementComponent {
  @Input() id: string;
  @Input() name: string;
}
