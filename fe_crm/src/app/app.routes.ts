import { Route } from '@angular/router';
import { customerRoutes } from '@/components/customer/customer.routes';
export const routes: Route[] = [
  {
    path: '',
    loadComponent: () => import('@/components/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'project-type',
    loadComponent: () =>
      import('@/components/project-type/project-type.component').then(
        (m) => m.ProjectTypeComponent,
      ),
  },
  ...customerRoutes,
];
