import { Route } from '@angular/router';
export const SingleEntryAcctRoutes: Route[] = [
  {
    path: 'single-entry-acct',
    children: [
      {
        path: 'init',
        loadComponent: () =>
          import('./init/single-entry-acct-init.component').then((m) => m.SingleEntryAcctInitComponent),
      },
      {
        path: 'approve',
        loadComponent: () =>
          import('./approve/single-entry-acct-approval.component').then((m) => m.SingleEntryAcctApprovalComponent),
      },
      {
        path: 'edit',
        loadComponent: () =>
          import('./edit/single-entry-acct-edit.component').then((m) => m.SingleEntryAcctEditComponent),
      },
    ],
  },
];
