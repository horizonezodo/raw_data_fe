import { Route } from '@angular/router';
import { ManagementSidebarMenuComponent } from './management-sidebar-menu/management-sidebar-menu.component';

export const menuRoutes: Route[] = [
  {
    path: '',
    component: ManagementSidebarMenuComponent,
  },
];
