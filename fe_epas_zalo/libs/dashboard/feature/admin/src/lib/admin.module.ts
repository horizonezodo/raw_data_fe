import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { adminRoutes } from './lib.routes';
import { UserManagementComponent } from './users/user-management/user-management.component';
import { CardFlexComponent } from 'card-flex';
import { TableFlexComponent } from 'table-flex';
import { RoleManagementComponent } from './roles/role-management/role-management.component';
import { GroupManagementComponent } from './groups/group-management/group-management.component';
import { UserDetailComponent } from './users/user-management/user-detail/user-detail.component';
import { GroupsComponent } from './users/user-management/groups/groups.component';
import { MatTabsModule } from '@angular/material/tabs';
import { ListUserComponent } from './users/list-user/list-user.component';
import { TableBeFlexComponent } from 'table-be-flex';
import { FormUserComponent } from './users/user-management/form-user/form-user.component';
import { ButtonFlexComponent } from 'button-flex';
import { ErrorsFlexComponent } from 'errors-flex';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { RoleDetailComponent } from './roles/role-management/role-detail/role-detail.component';
import { ListRoleComponent } from './roles/list-role/list-role.component';
import { FormRoleComponent } from './roles/role-management/form-role/form-role.component';
import { ListUserInRoleComponent } from './roles/role-management/list-user-in-role/list-user-in-role.component';
import { ListGroupComponent } from './groups/list-group/list-group.component';
import { FormGroupComponent } from './groups/group-management/form-group/form-group.component';
import { MembersComponent } from './groups/group-management/members/members.component';
import { ListRoleAssignComponent } from './users/user-management/role-mapping/list-role-assign/list-role-assign.component';
import { ListJoinGroupComponent } from './users/user-management/groups/list-join-group/list-join-group.component';
import { TimestampToDatePipe } from './users/user-management/user-detail/pipe/TimestampToDatePipe.pipe';
import { RoleMappingComponent } from './users/user-management/role-mapping/role-mapping.component';
import { RoleMappingToGroupComponent } from './groups/group-management/role-mapping/role-mapping-to-group.component';
import { AssignRolesComponent } from './groups/group-management/role-mapping/assign-roles/assign-roles.component';
import { ManagementMenuModule } from '@menu-management';
import { ServiceModule } from '@mfe/service-common';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { SharedModule } from '../../../../../../apps/dashboard/src/app/_metronic/shared/shared.module';
import { MatTreeModule } from '@angular/material/tree';
import { UserMenuComponent } from './users/user-management/user-menu/user-menu.component';
import { GroupMenuComponent } from './groups/group-management/group-menu/group-menu.component';
import { RemotesDynamicDetailComponent } from './remotes-dynamic/remotes-dynamic-detail/remotes-dynamic-detail.component';
import { ListClientComponent } from './clients/list-client/list-client.component';
import { FormClientComponent } from './clients/client-management/form-client/form-client.component';
import { ClientManagementComponent } from './clients/client-management/client-management.component';
import { GeneralSettingComponent } from './clients/client-management/form-client/general-setting/general-setting.component';
import { CapabilityConfigComponent } from './clients/client-management/form-client/capability-config/capability-config.component';
import {MatSlideToggleModule} from "@angular/material/slide-toggle";
import {
  ClientDetailSettingComponent
} from "./clients/client-management/client-detail-setting/client-detail-setting.component";
import {ListRoleClientComponent} from "./clients/client-management/list-role-client/list-role-client.component";
import {
  ClientRoleManagementComponent
} from "./clients/client-management/list-role-client/client-role-management/client-role-management.component";
import {
  FormClientRoleComponent
} from "./clients/client-management/list-role-client/client-role-management/client-form-role/form-client-role.component";
import {
  ClientRoleDetailComponent
} from "./clients/client-management/list-role-client/client-role-management/client-role-detail/client-role-detail.component";
import {
  ListUserInClientRoleComponent
} from "./clients/client-management/list-role-client/client-role-management/list-user-in-client-role/list-user-in-client-role.component";
import {TableFlexFilterComponent} from "dashboard/ui";
import {ClientSecretComponent} from "./clients/client-management/client-secret/client-secret.component";
import {
  ServiceAccountAssignRolesComponent
} from "./clients/client-management/list-role-client/client-role-management/service-account-assign-roles/service-account-assign-roles.component";
import { MatPaginatorModule } from '@angular/material/paginator';
import { GrantResourceRoleComponent } from './users/user-management/grant-resource-role/grant-resource-role.component';
import { ResourceTypeComponent } from './users/user-management/grant-resource-role/resourceType/resourceType.component';
import { ResourceListComponent } from './users/user-management/grant-resource-role/resource-list/resource-list.component';
import { TitleFlexComponent } from 'title-flex';
import { AddResourceComponent } from './users/user-management/grant-resource-role/add-resource/add-resource.component';
import { TableSelectComponent } from 'table-select';


@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(adminRoutes),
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
    MatSlideToggleModule,
    TableFlexFilterComponent,
    MatPaginatorModule,
    TitleFlexComponent,
    TableSelectComponent

  ],
  declarations: [
    UserManagementComponent,
    RoleManagementComponent,
    GroupManagementComponent,
    ListUserComponent,
    UserDetailComponent,
    GroupsComponent,
    FormUserComponent,
    RoleDetailComponent,
    ListRoleComponent,
    FormRoleComponent,
    ListUserInRoleComponent,
    ListGroupComponent,
    FormGroupComponent,
    MembersComponent,
    ListRoleAssignComponent,
    ListJoinGroupComponent,
    RoleMappingComponent,
    RoleMappingToGroupComponent,
    RemotesDynamicDetailComponent,
    ListClientComponent,
    FormClientComponent,
    ClientManagementComponent,
    GeneralSettingComponent,
    CapabilityConfigComponent,
    ClientDetailSettingComponent,
    ListRoleClientComponent,
    ClientRoleManagementComponent,
    FormClientRoleComponent,
    ClientRoleDetailComponent,
    ListUserInClientRoleComponent,
    ClientSecretComponent,
    ServiceAccountAssignRolesComponent,
    GrantResourceRoleComponent,
    ResourceTypeComponent,
    ResourceListComponent,
    AddResourceComponent,

  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminModule {}
