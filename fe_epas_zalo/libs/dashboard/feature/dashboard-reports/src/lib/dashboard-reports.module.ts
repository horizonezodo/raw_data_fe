import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { dashboardReportsRoutes } from './lib.routes';
import { DashboardReportManagementComponent } from './dashboard-report-management/dashboard-report-management.component';
import { ButtonFlexComponent } from 'button-flex';
import { ReactiveFormsModule } from '@angular/forms';
import { MatExpansionModule } from '@angular/material/expansion';
import { TitleFlexComponent } from 'title-flex';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatTreeModule } from '@angular/material/tree';
import { TableauReportComponent } from './dashboard-report-management/tableau-report/tableau-report.component';
import { PowerBiReportComponent } from './dashboard-report-management/power-bi-report/power-bi-report.component';
import { CardFlexComponent } from 'card-flex';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TreeFlexComponent } from 'tree-flex';
import { TestTreeComponent } from './test-tree/test-tree.component';
import { SideBarFlexComponent } from 'side-bar-flex';
import { LayoutSidebarDynamicComponent } from 'layout-sidebar-dynamic';
import { TreeDynamicComponent } from 'tree-dynamic';


@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(dashboardReportsRoutes),
    ButtonFlexComponent,
    ReactiveFormsModule,
    MatExpansionModule,
    TitleFlexComponent,
    MatButtonModule,
    MatCheckboxModule,
    MatIconModule,
    MatTreeModule,
    CardFlexComponent,
    MatDividerModule,
    MatProgressSpinnerModule,
    TreeFlexComponent,
    SideBarFlexComponent,
    LayoutSidebarDynamicComponent,
    TreeDynamicComponent
  ],
  declarations: [
    DashboardReportManagementComponent,
    TableauReportComponent,
    PowerBiReportComponent,
    TestTreeComponent,
  ],
})
export class DashboardReportsModule {}
