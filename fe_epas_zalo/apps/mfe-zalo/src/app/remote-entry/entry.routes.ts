import { Route } from '@angular/router';
import {authGuard} from "admin/data-access";
import {RemoteEntryComponent} from "./entry.component";

export const remoteRoutes: Route[] = [
  {
    path: 'auth',
    loadChildren: () =>
        import('auth').then((m) => m.AuthModule),
  },
  {
    path: 'subscriber-management',
    canActivate: [authGuard],
    loadChildren: () =>
      import('mfe-zalo/subscriber-management').then(
        (m) => m.SubscriberManagementModule
      ),
  },
  {
    path: 'service-management',
    canActivate: [authGuard],
    loadChildren: () =>
      import('mfe-zalo/service-management').then(
        (m) => m.ServiceManagementModule
      ),
  },
  {
    path: 'zns-template-management',
    canActivate: [authGuard],
    loadChildren: () =>
      import('mfe-zalo/zns-template').then((m) => m.ZnsTemplateModule),
  },
  {
    path: 'message-management',
    canActivate: [authGuard],
    loadChildren: () => import('mfe-zalo/message').then((m) => m.MessageModule),
  },
  {
    path: '',
    component: RemoteEntryComponent
  }
];
