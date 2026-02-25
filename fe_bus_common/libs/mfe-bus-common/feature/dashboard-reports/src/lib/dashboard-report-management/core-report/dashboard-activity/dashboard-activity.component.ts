import { Component, OnInit } from '@angular/core';
import { ResourceMappingDto, LoginInfo } from 'admin/data-access';
import { ResourceMappingService } from 'data-access';

@Component({
  selector: 'lib-dashboard-activity',
  templateUrl: './dashboard-activity.component.html',
  styleUrls: ['./dashboard-activity.component.scss'],
})
export class DashboardActivityComponent implements OnInit {
  title: string = 'Dashboard';
  subtitle: string = 'Hoạt động vận hành';
  loginInfo: LoginInfo | null;
  listBranch: ResourceMappingDto[] = [];
  selectedBranch: string = '';
  selectedSidebarItem: any = null;
  isSidebarOpen: boolean = true;

  constructor(private rms: ResourceMappingService) {}

  ngOnInit(): void {
    this.loadBranch();
  }

  loadBranch() {
    this.rms.getCurrentBranch().subscribe({
      next: (res) => {
        this.listBranch = res;
      
      },
      error: () => {
        // this.cdr.detectChanges();
      },
    });
  }
}
