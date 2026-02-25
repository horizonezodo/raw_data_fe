import { Route } from '@angular/router';

export const clientRoutes: Route[] = [
  {
    path: '',
    loadComponent: () => import('./clients.component').then(m => m.ClientsComponent),
  },
  {
    path: ':id',
    loadComponent: () => import('./client-management/client-management.component').then(m => m.ClientManagementComponent),
    children: [
      {
        path: ':name',
        loadComponent: () => import('./client-management/list-role-client/client-role-management/client-role-management.component').then(m => m.ClientRoleManagementComponent),
      },
    ],
  },
];
