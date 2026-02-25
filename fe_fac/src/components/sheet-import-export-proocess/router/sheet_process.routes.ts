import { Route } from '@angular/router';
export const SheetProcessRoutes: Route[] = [
  {
    path: 'sheet-process',
    children: [
      {
        path: 'init',
        loadComponent: () =>
          import('../init/sheet-start-proocess.component').then(
            (m) => m.SheetStartProocessComponent,
          ),
      },
      {
        path: 'approval',
        loadComponent: () =>
          import('../approve/sheet-approve.component').then((m) => m.SheetApproveComponent),
      },
      {
        path: 'edit',
        loadComponent: () =>
          import('../edit/sheet-edit.component').then((m) => m.SheetEditComponent),
      },
    ],
  },
];
