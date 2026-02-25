import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { ButtonFlexComponent } from 'button-flex';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { TableFlexComponent } from 'table-flex';
import { ErrorsFlexComponent } from 'errors-flex';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { TableBeFlexComponent } from 'table-be-flex';
import { TitleFlexComponent } from 'title-flex';
import { MatPaginatorModule } from '@angular/material/paginator';
import { TableBeComponent } from 'table-be';
import { processMonitorRoutes } from './lib.routes';
import { ProcessMonitorComponent } from './process-monitor/process-monitor.component';
import { ProcessMonitorDetailComponent } from './process-monitor/process-monitor-detail/process-monitor-detail.component';
import { BpmnViewComponent } from './process-monitor/bpmn/bpmn-view.component';
import { MatCardModule } from '@angular/material/card';
import {
  CustomPaginatorComponent,
  TbBeCustomComponent,
} from 'custom-paginator';

import { BtnComponent } from 'btn';
import { TbBeComponent } from 'tb-be';
import { TbFeComponent } from 'tb-fe';
import { StepComponent } from './process-monitor/step/step.component';
import { MonitorTaskComponent } from './monitor-task/monitor-task.component';
import { AssignUserComponent } from './monitor-task/assign-user/assign-user.component';
import { ListUserComponent } from './monitor-task/list-user/list-user.component';
import { UserBelongRoleComponent } from './monitor-task/user-belong-role/user-belong-role.component';

@NgModule({
  declarations: [
    ProcessMonitorComponent,
    ProcessMonitorDetailComponent,
    BpmnViewComponent,
    StepComponent,
    MonitorTaskComponent,
    AssignUserComponent,
    ListUserComponent,
    UserBelongRoleComponent,
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(processMonitorRoutes),
    HttpClientModule,
    ButtonFlexComponent,
    FormsModule,
    MatDialogModule,
    ReactiveFormsModule,
    MatButtonModule,
    TableFlexComponent,
    ErrorsFlexComponent,
    MatFormFieldModule,
    MatInputModule,
    MatExpansionModule,
    MatIconModule,
    TableBeFlexComponent,
    TitleFlexComponent,
    MatPaginatorModule,
    TableBeComponent,
    MatCardModule,
    CustomPaginatorComponent,
    BtnComponent,
    TbBeComponent,
    TbFeComponent,
    TbBeCustomComponent,
  ],
})
export class ProcessMonitorModule {}
