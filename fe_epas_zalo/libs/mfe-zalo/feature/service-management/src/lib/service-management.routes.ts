import { Route } from '@angular/router';
import { ServicesComponent } from './services/services.component';
import { ServicePackagesComponent } from './service-packages/service-packages.component';

export const serviceManagementRoutes: Route[] = [
  { path: 'services', component: ServicesComponent },
  {
    path: 'service-packages',
    component: ServicePackagesComponent
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'services'
  }
];
