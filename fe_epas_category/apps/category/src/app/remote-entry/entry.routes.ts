import { Route } from '@angular/router';
import { RemoteEntryComponent } from './entry.component';
import { authGuard } from 'admin/data-access';

export const remoteRoutes: Route[] = [
  { path: '', component: RemoteEntryComponent },
  {
    path: 'auth',
    loadChildren: () => import('auth').then((m) => m.AuthModule),
  },
  {
    path: 'area-type',
    canActivate: [authGuard],
    loadChildren: () => import('area-type').then((m) => m.AreaTypeModule),
  },
  {
    path: 'credit',
    canActivate: [authGuard],
    loadChildren: () =>
      import('CtgInfCreditInst').then((m) => m.CtgInfCreditInstModule),
  },
  {
    path: 'position',
    canActivate: [authGuard],
    loadChildren: () =>
      import('HrmInfPosition').then((m) => m.HrmInfPositionModule),
  },

  {
    path: 'title',
    canActivate: [authGuard],
    loadChildren: () => import('HrmInfTitle').then((m) => m.HrmInfTitleModule),
  },

  {
    path: 'service-products',
    canActivate: [authGuard],
    loadChildren: () =>
      import('service-products').then((m) => m.ServiceProductsModule),
  },

  {
    path: 'address',
    canActivate: [authGuard],
    loadChildren: () => import('address').then((m) => m.AddressModule),
  },
  {
    path: 'area',
    canActivate: [authGuard],
    loadChildren: () => import('area').then((m) => m.AreaModule),
  },
  {
    path: 'scoring-indc-group',
    canActivate: [authGuard],
    loadChildren: () =>
      import('scoring-indc-group').then((m) => m.ScoringIndcGroupModule),
  },
  {
    path: 'interest-rate',
    canActivate: [authGuard],
    loadChildren: () =>
      import('ctg-cfg-interest-rate').then((m) => m.InterestRateModule),
  },
  {
    path: 'scoring-type',
    canActivate: [authGuard],
    loadChildren: () =>
      import('scoring-type').then((m) => m.ScoringTypeModule),
  },

];
