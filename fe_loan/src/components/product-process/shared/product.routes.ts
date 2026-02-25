import { Route } from "@angular/router";

export const productRoutes: Route[] = [

  {
    path: 'product-process',
    children: [
      {
        path: 'info',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('../info/product-process.component').then((m) => m.ProductProcessComponent),
          },
          {
            path: 'detail',
            loadComponent: () =>
              import('../info/init/detail-product-process.component').then((m) => m.DetailProductProcessComponent),
          },
        ],
      },
      {
        path: 'register',
        children: [
          {
            path: 'init',
            loadComponent: () =>
              import('../register/init/detail-product-process-register.component').then(
                (m) => m.DetailProductProcessRegisterComponent,
              ),
          },
          {
            path: 'edit',
            loadComponent: () =>
              import('../register/edit/product-process-edit/product-process-edit.component').then(
                (m) => m.ProductProcessEditComponent,
              ),
          },
          {
            path: 'approve',
            loadComponent: () =>
              import('../register/approve/product-process-approval/product-process-approval.component').then(
                (m) => m.ProductProcessApprovalComponent,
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
              import('../edit/init/detail-product-process-edit.component').then(
                (m) => m.DetailProductProcessEditComponent,
              ),
          },
          {
            path: 'edit',
            loadComponent: () =>
              import('../edit/edit/product-process-edit/product-process-edit.component').then(
                (m) => m.ProductUpdateEditComponent,
              ),
          },
          {
            path: 'approve',
            loadComponent: () =>
              import('../edit/approve/product-process-approval/product-process-approval.component').then(
                (m) => m.ProductUpdateApprovalComponent,
              ),
          },
        ],
      },
    ],
  },
];


