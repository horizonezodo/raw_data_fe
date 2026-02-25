// Định nghĩa route cha `customer` và các route con tương ứng với từng component

import { Route } from '@angular/router';

// Nhóm tất cả route của customer vào một mảng để dùng chung ở app.routes.ts
export const customerRoutes: Route[] = [
  {
    path: 'customer',
    children: [
      {
        path: 'info',
        loadComponent: () =>
          import('./info/customer-info.component').then((m) => m.CustomerInfoComponent),
      },
      {
        path: 'info/:id',
        loadComponent: () =>
          import('./info/details/customer-info-details.component').then(
            (m) => m.CustomerInfoDetailsComponent,
          ),
      },
      {
        path: 'register',
        children: [
          {
            path: 'init',
            loadComponent: () =>
              import('./register/init/customer-register-init.component').then(
                (m) => m.CustomerRegisterInitComponent,
              ),
          },
          {
            path: 'edit',
            loadComponent: () =>
              import('./register/edit/customer-register-edit.component').then(
                (m) => m.CustomerRegisterEditComponent,
              ),
          },
          {
            path: 'approve',
            loadComponent: () =>
              import('./register/approve/customer-register-approve.component').then(
                (m) => m.CustomerRegisterApproveComponent,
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
              import('./adjust/init/customer-adjust-init.component').then(
                (m) => m.CustomerAdjustInitComponent,
              ),
          },
          {
            path: 'edit',
            loadComponent: () =>
              import('./adjust/edit/customer-adjust-edit.component').then(
                (m) => m.CustomerAdjustEditComponent,
              ),
          },
          {
            path: 'approve',
            loadComponent: () =>
              import('./adjust/approve/customer-adjust-approve.component').then(
                (m) => m.CustomerAdjustApproveComponent,
              ),
          },
        ],
      },
    ],
  },
];
