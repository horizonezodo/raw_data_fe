import { Route } from '@angular/router';
import { interestRoutes } from '@/components/interest-process/shared/interest.routes';
import { disbursementRoutes } from '@/components/disbursement/disbursement.routes';
import { productRoutes } from '@/components/product-process/shared/product.routes';
import { principalAndInterestRoutes } from '@/components/collect-principal-and-interest/shared/principal-and-interest.routes';
import { loanTransactionRoutes } from '@/components/loan-transaction/shared/loan-transaction.routes';
import { debtExtensionRoutes } from '@/components/debt-extension/shared/debt-extension.routes';

export const routes: Route[] = [
  {
    path: 'loan-management',
    loadComponent: () => import('@/components/loan-management/loan-management.component').then((m) => m.LoanManagementComponent),
  },
  {
    path: 'scoring-indc-group',
    loadComponent: () => import('@/components/scoring-indc-group/scoring-indc-group.component').then((m) => m.ScoringIndcGroupComponent),
  },
  {
    path: 'scoring-type',
    loadComponent: () => import('@/components/scoring-type/scoring-type.component').then((m) => m.ScoringTypeComponent),
  },
  {
    path: 'cfg-scoring-benchmark',
    loadComponent: () => import('@/components/ctg-cfg-scoring-benchmark/ctg-cfg-scoring-benchmark.component').then((m) => m.CtgCfgScoringBenchmarkComponent),
  },
  {
    path: 'cfg-scoring-indc',
    loadComponent: () => import('@/components/ctg-cfg-scoring-indc/ctg-cfg-scoring-indc.component').then((m) => m.CtgCfgScoringIndcComponent),
  },
  {
    path: 'cfg-purpose',
    loadComponent: () =>
      import('@/components/loan-purpose/loan-purpose.component').then((m) => m.LoanPurposeComponent),
  },
  {
    path: 'cfg-collateral-type',
    loadComponent: () =>
      import('@/components/ctg-cfg-collateral-type/ctg-cfg-collateral-type.component').then((m) => m.CtgCfgCollateralTypeComponent),
  },
  {
    path: 'interest-rate',
    loadComponent: () =>
      import('@/components/ctg-cfg-interest-rate/ctg-cfg-interest-rate.component').then(
        (m) => m.CtgCfgInterestRateComponent,
      ),
  },
  {
    path: 'cfg-scoring-indc-mapp',
    loadComponent: () => import('@/components/ctg-cfg-scoring-indc-mapp/ctg-cfg-scoring-indc-mapp.component').then((m) => m.CtgCfgScoringIndcMappComponent),
  },
  {
    path: 'refund-of-debt-group',
    loadComponent: () => import('@/components/refund-of-debt-group/register/init/init.component').then((m) => m.InitComponent),
  },
  {
    path: 'capital-use',
    loadComponent: () => import('@/components/type-of-capital-use/type-of-capital-use.component').then((m) => m.TypeOfCapitalUseComponent),
  },
  ...interestRoutes,
  ...disbursementRoutes,
  ...productRoutes,
  ...principalAndInterestRoutes,
  ...loanTransactionRoutes,
  ...debtExtensionRoutes
];
