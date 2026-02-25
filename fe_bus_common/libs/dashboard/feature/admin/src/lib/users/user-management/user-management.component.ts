import {Component, Input, OnInit} from '@angular/core';

@Component({
  selector: 'lib-user-management',
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss'],
})
export class UserManagementComponent {
  @Input() id!: string;
  @Input() action:string;
}
