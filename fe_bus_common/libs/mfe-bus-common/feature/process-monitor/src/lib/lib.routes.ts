import { Route } from '@angular/router';
import { ProcessMonitorComponent } from './process-monitor/process-monitor.component';
import { MonitorTaskComponent } from './monitor-task/monitor-task.component';
import { ProcessMonitorDetailComponent } from './process-monitor/process-monitor-detail/process-monitor-detail.component';

export const processMonitorRoutes: Route[] = [
  {
    path: '',
    component: ProcessMonitorComponent,
  },

  {
    path: 'detail',
    component: ProcessMonitorDetailComponent,
  },

  {
    path: 'monitor-task',
    component: MonitorTaskComponent,
  },
];
