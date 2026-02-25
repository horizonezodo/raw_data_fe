import { Route } from '@angular/router';

export const routes: Route[] = [
  {
    path: '',
    loadComponent: () => import('@/components/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'category/position',
    loadComponent: () =>
      import('@/components/position/position.component').then((m) => m.PositionComponent),
  },
  {
    path: 'category/title',
    loadComponent: () => import('@/components/title/title.component').then((m) => m.TitleComponent),
  },
  {
    path: 'org-unit',
    loadComponent: () =>
      import('@/components/org-unit/org-unit.component').then((m) => m.OrgUnitComponent),
  },
  {
    path: 'employee',
    loadComponent: () =>
      import('@/components/employee/employee.component').then((m) => m.EmployeeComponent),
  },
  {
    path: 'employee/create',
    loadComponent: () =>
      import('@/components/employee-tabs/employee-tabs.component').then(
        (m) => m.EmployeeTabsComponent,
      ),
  },
  {
    path: 'employee/view',
    loadComponent: () =>
      import('@/components/employee-tabs/employee-tabs.component').then(
        (m) => m.EmployeeTabsComponent,
      ),
  },
  {
    path: 'employee/edit',
    loadComponent: () =>
      import('@/components/employee-tabs/employee-tabs.component').then(
        (m) => m.EmployeeTabsComponent,
      ),
  },
  {
    path: 'employee/register',
    loadComponent: () =>
      import('@/components/employee-tabs/employee-tabs.component').then(
        (m) => m.EmployeeTabsComponent,
      ),
  },
  {
    path: 'employee/approve-register',
    loadComponent: () =>
      import('@/components/employee-tabs/employee-tabs.component').then(
        (m) => m.EmployeeTabsComponent,
      ),
  },
];
