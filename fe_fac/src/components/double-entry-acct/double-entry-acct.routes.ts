
import { Route } from '@angular/router';
export const DoubleEntryAcctRoutes: Route[] = [
  {
    path: 'double-accounting',
    children: [
      {
        path: 'init',
        loadComponent: () =>
          import('./info/init/double-entry-acct-init.component').then(
            (m) => m.DoubleEntryAcctInitComponent,
          ),
      },
      {
        path: 'register/approve',
        loadComponent: () =>
          import('./register/approve/double-entry-acct-register-approve.component').then(
            (m) => m.DoubleEntryAcctRegisterApproveComponent,
          ),
      },
      {
        path: 'register/edit',
        loadComponent: () =>
          import('./register/edit/double-entry-acct-register-edit.component').then(
            (m) => m.DoubleEntryAcctRegisterEditComponent,
          ),
      },
    ],
  },
];
