import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { serviceManagementRoutes } from './service-management.routes';
import { TitleFlexComponent } from 'title-flex';
import { MatExpansionModule } from '@angular/material/expansion';
import { BtnComponent } from 'btn';
import { TableBeFlexComponent } from 'table-be-flex';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ServicesComponent } from './services/services.component';
import { ServicePackagesComponent } from './service-packages/service-packages.component';
import { ServiceDetailComponent } from './services/service-detail/service-detail.component';
import { ServicePackageMappingComponent } from './services/service-detail/service-package-mapping/service-package-mapping.component';
import { TransactionMappingComponent } from './services/service-detail/transaction-mapping/transaction-mapping.component';
import { TemplateMappingComponent } from './services/service-detail/template-mapping/template-mapping.component';
import { MatDialogModule } from '@angular/material/dialog';
import { TransactionTypesComponent } from './services/service-detail/transaction-mapping/transaction-types/transaction-types.component';
import { ListServicePackageComponent } from './services/service-detail/service-package-mapping/list-service-package/list-service-package.component';
import { ServicePackageDetailComponent } from './service-packages/service-package-detail/service-package-detail.component';
import { TableSelectComponent } from 'table-select';
import { TableFlexComponent } from 'table-flex';
import { ServiceInfoComponent } from './services/service-detail/service-info/service-info.component';
import { ServicePackageInfoComponent } from './service-packages/service-package-detail/service-package-info/service-package-info.component';
import { ServiceMappingComponent } from './service-packages/service-package-detail/service-mapping/service-mapping.component';
import { ListServiceComponent } from './service-packages/service-package-detail/service-mapping/list-service/list-service.component';
import { MatPaginatorModule } from '@angular/material/paginator';
import { ButtonFlexComponent } from 'button-flex';
import { TemplateDetailComponent } from './services/service-detail/template-mapping/template-detail/template-detail.component';
import { InputTimeComponent } from 'input-time';
import { PositiveIntegerOnlyDirective } from '@mfe/service-common';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(serviceManagementRoutes),
    TitleFlexComponent,
    MatExpansionModule,
    BtnComponent,
    TableBeFlexComponent,
    ReactiveFormsModule,
    MatDialogModule,
    FormsModule,
    TableSelectComponent,
    TableFlexComponent,
    MatPaginatorModule,
    ButtonFlexComponent,
    InputTimeComponent
  ],
  declarations: [
    ServicesComponent,
    ServiceDetailComponent,
    ServicePackagesComponent,
    ServicePackageMappingComponent,
    TransactionMappingComponent,
    TemplateMappingComponent,
    TransactionTypesComponent,
    ListServicePackageComponent,
    ServicePackageDetailComponent,
    ServiceInfoComponent,
    ServicePackageInfoComponent,
    ServiceMappingComponent,
    ListServiceComponent,
    TemplateDetailComponent,
    PositiveIntegerOnlyDirective
  ],
})
export class ServiceManagementModule { }
