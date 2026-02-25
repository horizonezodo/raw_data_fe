import { Route } from '@angular/router';

export const processRoutes: Route[] = [
  {
    path: '',
    loadComponent: () => import('./process-monitor.component').then(m => m.ProcessMonitorComponent),
  },
  {
    path: 'detail',
    loadComponent: () => import('./process-monitor-detail/process-monitor-detail.component').then(m => m.ProcessMonitorDetailComponent),
  },
];
