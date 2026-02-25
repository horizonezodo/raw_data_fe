import { Route } from '@angular/router';
import { ErrorComponent } from './error.component';

export const errorRoutes: Route[] = [
  {
    path: 'error/403',
    component: ErrorComponent,
    data: { code: '403' },
  },
  {
    path: 'error/404',
    component: ErrorComponent,
    data: { code: '404' },
  },
  {
    path: 'error/502',
    component: ErrorComponent,
    data: { code: '502' },
  },
  {
    path: 'error/:code',
    component: ErrorComponent,
  },
  {
    path: 'error',
    redirectTo: 'error/404',
    pathMatch: 'full',
  },
];
