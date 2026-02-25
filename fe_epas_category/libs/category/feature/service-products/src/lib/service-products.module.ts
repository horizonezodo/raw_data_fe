import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CtgCfgCollateralTypeComponent } from './ctg-cfg-collateral-type/ctg-cfg-collateral-type.component';
import { CollateralTypeDetailComponent } from './ctg-cfg-collateral-type/collateral-type-detail/collateral-type-detail.component';
import { ReactiveFormsModule } from '@angular/forms';
import { TitleFlexComponent } from 'title-flex';
import { CustomTbBeComponent } from 'custom-tb-be';
import { BtnComponent } from 'btn';
import { RouterModule } from '@angular/router';
import { productServiceRoutes } from './lib.routes';
import { LoanPurposeComponent } from './loan-purpose/loan-purpose.component';
import { LoanPurposeDetailComponent } from './loan-purpose/loan-purpose-detail/loan-purpose-detail.component';
import { EconomicTypeComponent } from './economic-type/economic-type.component';
import { EconomicTypeDetailComponent } from './economic-type/economic-type-detail/economic-type-detail.component';
import { InfIndustryComponent } from './inf-industry/inf-industry.component';
import { InfIndustryDetailComponent } from './inf-industry/inf-industry-detail/inf-industry-detail.component';
import { NumberFormatDirective } from 'category-data-access';
import { TbFeComponent } from 'tb-fe';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(productServiceRoutes),
    ReactiveFormsModule,
    TitleFlexComponent,
    CustomTbBeComponent,
    BtnComponent,
    NumberFormatDirective,
    TbFeComponent,
  ],
  declarations: [
    CtgCfgCollateralTypeComponent,
    CollateralTypeDetailComponent,
    LoanPurposeComponent,
    LoanPurposeDetailComponent,
    EconomicTypeComponent,
    EconomicTypeDetailComponent,
    InfIndustryComponent,
    InfIndustryDetailComponent,
  ],
})
export class ServiceProductsModule {}
