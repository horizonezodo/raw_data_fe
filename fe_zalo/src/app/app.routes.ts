import { Route } from '@angular/router';

export const routes: Route[] = [
  {
    path: 'subscriber-management/zalo-app',
    loadComponent: () =>
      import('@/components/subscriber-management/zalo-app/zalo-app.component').then((m) => m.ZaloAppComponent),
  },

];
