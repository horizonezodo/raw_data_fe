import { Route } from "@angular/router";

export const disbursementRoutes: Route[] = [

  {
    path: 'disbursement',
    children: [
      {
        path: 'register',
        children: [
          {
            path: 'init',
            loadComponent: () =>
              import('../disbursement/register/init/init.component').then(
                (m) => m.InitComponent,
              ),
          },
          {
            path: 'complete-disbursement',
            loadComponent: () =>
              import('../disbursement/register/complete-disbursement/complete-disbursement.component').then(
                (m) => m.CompleteDisbursementComponent,
              ),
          },
          {
            path: 'approve',
            loadComponent: () =>
              import('../disbursement/register/approve/approve.component').then(
                (m) => m.ApproveComponent,
              ),
          },
        ],
      },
    ],
  },
];
