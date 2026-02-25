import { Route } from '@angular/router';

export const routes: Route[] = [
  {
    path: '',
    loadComponent: () => import('@/components/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'cfg-def-int-rate',
    loadComponent: () =>
      import('@/components/cfg-def-int-rate/cfg-def-int-rate.component').then(
        (m) => m.CfgDefIntRateComponent,
      ),
  },
  {
    path: 'category/dep-product',
    loadComponent: () =>
      import('@/components/dep-product/dep-product.component').then((m) => m.DepProductComponent),
  }
];
