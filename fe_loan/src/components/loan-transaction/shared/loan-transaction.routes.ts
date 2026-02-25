import { Route } from "@angular/router";

export const loanTransactionRoutes: Route[] = [

  {
    path: 'loan-transaction',
    children: [
      {
        path: 'register',
        children: [
          {
            path: 'init',
            loadComponent: () =>
              import('../register/init/init.component').then(
                (m) => m.InitComponent,
              ),
          },

        ],
      },
    ],
  },
];


