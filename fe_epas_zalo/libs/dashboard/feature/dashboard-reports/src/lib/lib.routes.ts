import { Route } from '@angular/router';
import {
  DashboardReportManagementComponent
} from './dashboard-report-management/dashboard-report-management.component';
import { TableauReportComponent } from './dashboard-report-management/tableau-report/tableau-report.component';
import { PowerBiReportComponent } from './dashboard-report-management/power-bi-report/power-bi-report.component';
import { TestTreeComponent } from './test-tree/test-tree.component';

export const dashboardReportsRoutes: Route[] = [
  /* { path: '', pathMatch: 'full', component: InsertYourComponentHere } */
  {
    path: 'view',
    component: DashboardReportManagementComponent,
  },
  { path: 'view/tableau/:name', component: TableauReportComponent },
  { path: 'view/power-bi/:name', component: PowerBiReportComponent },
  { path: 'tree', component: TestTreeComponent },
];
