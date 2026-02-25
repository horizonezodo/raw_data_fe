import { Route } from '@angular/router';
import { RemoteEntryComponent } from './entry.component';
import { authGuard } from 'admin/data-access';

export const remoteRoutes: Route[] = [
  {
    path: '',
    component: RemoteEntryComponent,
  },
  {
    path: 'auth',
    loadChildren: () => import('auth').then((m) => m.AuthModule),
  },
  {
    path: 'rule',
    canActivate: [authGuard],
    loadChildren: () => import('feature').then((m) => m.FeatureModule),
  },
  {
    path: 'option',
    canActivate: [authGuard],
    loadChildren: () => import('option').then((m) => m.OptionModule),
  },
  {
    path: 'process-monitor',
    canActivate: [authGuard],

    loadChildren: () =>
      import('process-monitor').then((m) => m.ProcessMonitorModule),
  },
  {
    path: 'report-extraction',
    canActivate: [authGuard],
    loadChildren: () =>
      import('report-extraction').then((m) => m.ReportExtractionModule),
  },
  {
    path: 'report-group',
    canActivate: [authGuard],
    loadChildren: () =>
      import('report-group').then((m) => m.ReportGroupModule),
  },
  {
    path: 'report-param-base',
    canActivate: [authGuard],
    loadChildren: () =>
      import('report-param-base').then((m) => m.ReportParamBaseModule),
  },
  {
    path: 'report-templates',
    canActivate: [authGuard],
    loadChildren: () =>
      import('report-templates').then((m) => m.ReportTemplatesModule),
  },
   {
    path: 'dashboard-reports',
    canActivate: [authGuard],
    loadChildren: () =>
      import('dashboard-reports').then((m) => m.DashboardReportsModule),
  },
];
