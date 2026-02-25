import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { dashboardFeatureScheduleRoutes } from './lib.routes';
import { DetailJobComponent } from './detail-job/detail-job.component';
import { CardFlexComponent } from 'card-flex';
import { TableFlexComponent } from 'table-flex';
import { MatTabsModule } from '@angular/material/tabs';
import { TableBeFlexComponent } from 'table-be-flex';
import { ButtonFlexComponent } from 'button-flex';
import { ErrorsFlexComponent } from 'errors-flex';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TimestampToDatePipe } from '../../../admin/src/lib/users/user-management/user-detail/pipe/TimestampToDatePipe.pipe';
import { AssignRolesComponent } from '../../../admin/src/lib/groups/group-management/role-mapping/assign-roles/assign-roles.component';
import { ManagementMenuModule } from '@menu-management';
import { ServiceModule } from '@mfe/service-common';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { SharedModule } from '../../../../../../apps/dashboard/src/app/_metronic/shared/shared.module';
import { MatTreeModule } from '@angular/material/tree';
import { UserMenuComponent } from '../../../admin/src/lib/users/user-management/user-menu/user-menu.component';
import { GroupMenuComponent } from '../../../admin/src/lib/groups/group-management/group-menu/group-menu.component';
import { ManageLogComponent } from './manage-log/manage-log.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(dashboardFeatureScheduleRoutes),
    CardFlexComponent,
    TableFlexComponent,
    MatTabsModule,
    TableBeFlexComponent,
    ButtonFlexComponent,
    ErrorsFlexComponent,
    FormsModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    TimestampToDatePipe,
    AssignRolesComponent,
    ManagementMenuModule,
    ServiceModule,
    MatButtonModule,
    MatCheckboxModule,
    MatIconModule,
    SharedModule,
    MatTreeModule,
    UserMenuComponent,
    GroupMenuComponent,
  ],
  declarations: [DetailJobComponent, ManageLogComponent],
})
export class DashboardFeatureScheduleModule {}
