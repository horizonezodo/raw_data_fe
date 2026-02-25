import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { dashboardReportsRoutes } from './lib.routes';
import { DashboardReportManagementComponent } from './dashboard-report-management/dashboard-report-management.component';
import { ButtonFlexComponent } from 'button-flex';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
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
import { SideBarFlexComponent } from 'side-bar-flex';
import { LayoutSidebarDynamicComponent } from 'layout-sidebar-dynamic';
import { TreeDynamicComponent } from 'tree-dynamic';
import { DashboardActivityComponent } from './dashboard-report-management/core-report/dashboard-activity/dashboard-activity.component';
import { GeneralActivitiesComponent } from './dashboard-report-management/core-report/dashboard-activity/general-activities/general-activities.component';
import { TaskAssignmentComponent } from './dashboard-report-management/core-report/dashboard-activity/task-assignment/task-assignment.component';
import { TaskStateChartComponent } from './dashboard-report-management/core-report/dashboard-activity/task-state-chart/task-state-chart.component';
import { TaskPercentageChartComponent } from './dashboard-report-management/core-report/dashboard-activity/task-percentage-chart/task-percentage-chart.component';
import { TaskOverdueComponent } from './dashboard-report-management/core-report/dashboard-activity/task-overdue/task-overdue.component';
import { TodoTaskComponent } from './dashboard-report-management/core-report/dashboard-activity/todo-task/todo-task.component';
import { TitleFilterDateComponent } from 'title-filter-date';
import { TbBeComponent } from 'tb-be';
import { TbFeComponent } from 'tb-fe';
import { NgApexchartsModule } from 'ng-apexcharts';
import { BtnComponent } from 'btn';
import { CoreReportComponent } from './dashboard-report-management/core-report/core-report.component';
import { DashHomeComponent } from './dash-home/dash-home.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(dashboardReportsRoutes),
    FormsModule,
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
    TreeDynamicComponent,
    TitleFilterDateComponent,
    TbBeComponent,
    TbFeComponent,
    NgApexchartsModule,
    BtnComponent,
  ],
  declarations: [
    DashboardReportManagementComponent,
    TableauReportComponent,
    PowerBiReportComponent,
    DashboardActivityComponent,
    GeneralActivitiesComponent,
    TaskAssignmentComponent,
    TaskStateChartComponent,
    TaskPercentageChartComponent,
    TaskOverdueComponent,
    TodoTaskComponent,
    CoreReportComponent,
    DashHomeComponent,
  ],
  exports: [
    CoreReportComponent,
    PowerBiReportComponent,
    TableauReportComponent,
  ],
})
export class DashboardReportsModule {}
