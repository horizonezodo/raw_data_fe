import {Route} from '@angular/router';
import {UserManagementComponent} from './users/user-management/user-management.component';
import {ListUserComponent} from './users/list-user/list-user.component';
import {ListRoleComponent} from './roles/list-role/list-role.component';
import {RoleManagementComponent} from './roles/role-management/role-management.component';
import {ListGroupComponent} from './groups/list-group/list-group.component';
import {GroupManagementComponent} from './groups/group-management/group-management.component';
import {RemotesDynamicManagementComponent} from './remotes-dynamic/remotes-dynamic-management.component';
import {ListClientComponent} from "./clients/list-client/list-client.component";
import {ClientManagementComponent} from "./clients/client-management/client-management.component";
import {
  ClientRoleManagementComponent
} from "./clients/client-management/list-role-client/client-role-management/client-role-management.component";


export const adminRoutes: Route[] = [
  {path: 'users', component: ListUserComponent},
  {path: 'users/:id', component: UserManagementComponent},
  {path: 'users/:id/:action', component: UserManagementComponent},  
  {path: 'roles', component: ListRoleComponent},
  {path: 'roles/:name', component: RoleManagementComponent},
  {path: 'groups', component: ListGroupComponent},
  {path: 'groups/:id', component: GroupManagementComponent},
  {path: 'remote-mfe', component: RemotesDynamicManagementComponent},
  {path: 'clients', component: ListClientComponent},
  {path: 'clients/:id', component: ClientManagementComponent},
  {path: 'clients/:id/:name', component: ClientRoleManagementComponent},
  /* { path: '', pathMatch: 'full', component: InsertYourComponentHere } */
];
