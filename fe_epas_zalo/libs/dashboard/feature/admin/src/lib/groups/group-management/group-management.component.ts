import { Component, Input, OnInit } from '@angular/core';
import { GroupsService } from 'admin/data-access';

@Component({
  selector: 'lib-group-management',
  templateUrl: './group-management.component.html',
  styleUrls: ['./group-management.component.scss'],
})
export class GroupManagementComponent implements OnInit{
  @Input() id: string;

  groupName: string;
  constructor(private groupService: GroupsService) {
  }

  ngOnInit(): void {
    this.groupService.findOne(this.id).subscribe({
      next: (res) => {
        this.groupName = res.data.name
      },
      error: (err) => {
        console.error(err);
      }
    })
  }

}
