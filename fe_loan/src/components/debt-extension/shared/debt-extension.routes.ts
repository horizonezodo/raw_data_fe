import { Route } from "@angular/router";

export const debtExtensionRoutes: Route[] = [

  {
    path: 'debt',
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
