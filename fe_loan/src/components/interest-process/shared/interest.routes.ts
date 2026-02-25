import { Route } from "@angular/router";

export const interestRoutes: Route[] = [

  {
    path: 'interest-process',
    children: [
      {
        path: 'info',
        loadComponent: () =>
          import('../info/interest-process.component').then((m) => m.InterestProcessComponent),
      },
      {
        path: 'info/detail',
        loadComponent: () =>
          import('../info/init/detail-interest-process.component').then((m) => m.DetailInterestProcessComponent),
      },
      {
        path: 'register',
        children: [
          {
            path: 'init',
            loadComponent: () =>
              import('../register/init/detail-interest-process-register.component').then(
                (m) => m.DetailInterestProcessRegisterComponent,
              ),
          },
          {
            path: 'edit',
            loadComponent: () =>
              import('../register/edit/interest-process-edit/interest-process-edit.component').then(
                (m) => m.InterestProcessEditComponent,
              ),
          },
          {
            path: 'approve',
            loadComponent: () =>
              import('../register/approve/interest-process-approval/interest-process-approval.component').then(
                (m) => m.InterestProcessApprovalComponent,
              ),
          },
        ],
      },
      {
        path: 'adjust',
        children: [
          {
            path: 'init',
            loadComponent: () =>
              import('../adjust/init/detail-interest-process-edit.component').then(
                (m) => m.DetailInterestProcessEditComponent,
              ),
          },
          {
            path: 'edit',
            loadComponent: () =>
              import('../adjust/edit/interest-process-edit/interest-process-edit.component').then(
                (m) => m.InterestUpdateEditComponent,
              ),
          },
          {
            path: 'approve',
            loadComponent: () =>
              import('../adjust/approve/interest-process-approval/interest-process-approval.component').then(
                (m) => m.InterestEditApprovalComponent,
              ),
          },
        ],
      },
    ],
  },
];
