import { Route } from '@angular/router';
import { ReportGroupComponent } from './report-group/report-group.component';

export const reportGroupRoutes: Route[] = [
  {
    path: '',
    component: ReportGroupComponent,
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: '',
  },
];
