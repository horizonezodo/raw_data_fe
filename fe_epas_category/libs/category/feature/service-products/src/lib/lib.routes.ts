import { Routes } from '@angular/router';
import { CtgCfgCollateralTypeComponent } from './ctg-cfg-collateral-type/ctg-cfg-collateral-type.component';
import { EconomicTypeComponent } from './economic-type/economic-type.component';
import { LoanPurposeComponent } from './loan-purpose/loan-purpose.component';
import { InfIndustryComponent } from './inf-industry/inf-industry.component';

export const productServiceRoutes: Routes = [
  {
    path: 'collateral-type',
    component: CtgCfgCollateralTypeComponent,
  },
  {
    path: 'economic-type',
    component: EconomicTypeComponent,
  },
  {
    path: 'loan-purpose',
    component: LoanPurposeComponent,
  },
  {
    path: 'inf-industry',
    component: InfIndustryComponent,
  },

]
