import { Route } from '@angular/router';
import { SheetProcessRoutes } from '@/components/sheet-import-export-proocess/router/sheet_process.routes';
import { SingleEntryAcctRoutes } from '@/components/single-entry-acct/single-entry-acct.routes';
import { DoubleEntryAcctRoutes } from '@/components/double-entry-acct/double-entry-acct.routes';

export const routes: Route[] = [
  {
    path: '',
    loadComponent: () => import('@/components/home/home.component').then((m) => m.HomeComponent),
  },

  {
    path: 'account-classification',
    loadComponent: () =>
      import('@/components/account-classification/account-classification.component').then(
        (m) => m.AccountClassificationComponent,
      ),
  },
  {
    path: 'regulated-account',
    loadComponent: () =>
      import('@/components/regulated-account/regulated-account.component').then(
        (m) => m.RegulatedAccountComponent,
      ),
  },
  {
    path: 'account-entry',
    loadComponent: () =>
      import('@/components/account-entry/account-entry.component').then(
        (m) => m.AccountEntryComponent,
      ),
  },
  {
    path: 'fac-inf-acc',
    loadComponent: () =>
      import('@/components/fac-inf-acc/fac-inf-acc.component').then((m) => m.FacInfAccComponent),
  },
  ...SheetProcessRoutes,
  ...SingleEntryAcctRoutes,
  ...DoubleEntryAcctRoutes,
];
