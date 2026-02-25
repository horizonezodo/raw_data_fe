import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { reportTemplatesModuleRoutes } from './lib.routes';
import { TitleFlexComponent } from 'title-flex';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { TableBeFlexComponent } from 'table-be-flex';
import { BtnComponent } from 'btn';
import { MatPaginatorModule } from '@angular/material/paginator';
import { ListReportComponent } from './list-report/list-report.component';
import { ReportDetailsComponent } from './list-report/report-details/report-details.component';
import { ReportInfoComponent } from './list-report/report-details/report-info/report-info.component';
import { InputParametersComponent } from './list-report/report-details/input-parameters/input-parameters.component';
import { ParameterConstraintsComponent } from './list-report/report-details/parameter-constraints/parameter-constraints.component';
import { InputParameterDetailsComponent } from './list-report/report-details/input-parameters/input-parameter-details/input-parameter-details.component';
import { ParameterConstraintDetailsComponent } from './list-report/report-details/parameter-constraints/parameter-constraint-details/parameter-constraint-details.component';
import { LayoutRtComponent } from './layout/layout-rt.component';
import { LayoutSidebarDynamicComponent } from 'layout-sidebar-dynamic';
import { TreeDynamicComponent } from 'tree-dynamic';
import { TbBeComponent } from 'tb-be';
import { ButtonFlexComponent } from 'button-flex';
import { MenuTreeNodeComponent, MenuTreeSelectComponent } from 'menu-tree-select';
import { TabFlexComponent } from 'tab-flex';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(reportTemplatesModuleRoutes),
    ReactiveFormsModule,
    FormsModule,
    TitleFlexComponent,
    TableBeFlexComponent,
    MatIconModule,
    BtnComponent,
    MatPaginatorModule,
    NgSelectModule,
    LayoutSidebarDynamicComponent,
    TreeDynamicComponent,
    TbBeComponent,
    ButtonFlexComponent,
    MenuTreeSelectComponent,
    MatExpansionModule,
    TabFlexComponent,
    MenuTreeNodeComponent
  ],
  declarations: [
    ListReportComponent,
    ReportDetailsComponent,
    ReportInfoComponent,
    InputParametersComponent,
    ParameterConstraintsComponent,
    InputParameterDetailsComponent,
    ParameterConstraintDetailsComponent,
    LayoutRtComponent,
  ],
})
export class ReportTemplatesModule {}
