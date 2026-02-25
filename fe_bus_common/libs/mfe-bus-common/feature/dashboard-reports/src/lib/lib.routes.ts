import { Route } from '@angular/router';
import { DashboardReportManagementComponent } from './dashboard-report-management/dashboard-report-management.component';
import { CoreReportComponent } from './dashboard-report-management/core-report/core-report.component';
import { DashHomeComponent } from './dash-home/dash-home.component';

export const dashboardReportsRoutes: Route[] = [
  {
    path: '',
    component: DashHomeComponent,
  },
  {
    path: 'view',
    component: DashboardReportManagementComponent,
  },
  // {
  //   path: 'core',
  //   component: CoreReportComponent,
  // },
];
