import { Route } from "@angular/router";

export const principalAndInterestRoutes: Route[] = [

  {
    path: 'principal',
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
