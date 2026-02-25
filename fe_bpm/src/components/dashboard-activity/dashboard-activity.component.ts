import { LoginInfo, ResourceMappingDto } from '@/interfaces/smr-txn-score-status.interface';
import { ResourceMappingService } from '@/services/ctg-cfg-resource-mapping.service';
import { Component, inject, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TitleFlexComponent } from '@epas/core';
import { FormsModule } from '@angular/forms';
import { GeneralActivitiesComponent } from './general-activities/general-activities.component';
import { TaskOverdueComponent } from './task-overdue/task-overdue.component';
import { TaskAssignmentComponent } from './task-assignment/task-assignment.component';
import { TaskStateChartComponent } from './task-state-chart/task-state-chart.component';
import { TaskPercentageChartComponent } from './task-percentage-chart/task-percentage-chart.component';
import { DashboardReport } from '@/interfaces/dashboard-report.interface';

@Component({
  selector: 'lib-dashboard-activity',
  imports: [
    CommonModule,
    TitleFlexComponent,
    FormsModule,
    GeneralActivitiesComponent,
    TaskOverdueComponent,
    TaskAssignmentComponent,
    TaskStateChartComponent,
    TaskPercentageChartComponent,
  ],
  templateUrl: './dashboard-activity.component.html',
  styleUrls: ['./dashboard-activity.component.scss'],
})
export class DashboardActivityComponent implements OnInit {
  @Input() report!: DashboardReport;
  title: string = 'Dashboard';
  subtitle: string = 'Hoạt động vận hành';
  loginInfo: LoginInfo | null = null;
  listBranch: ResourceMappingDto[] = [];
  selectedBranch: string = '';
  selectedSidebarItem: any = null;
  isSidebarOpen: boolean = true;

  private readonly rms = inject(ResourceMappingService);

  ngOnInit(): void {
    this.loadBranch();
  }

  loadBranch() {
    this.rms.getCurrentBranch().subscribe({
      next: (res) => {
        this.listBranch = res;
      },
      error: () => {
      },
    });
  }
}
