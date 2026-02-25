import { Route } from '@angular/router';
import { ZnsTemplateComponent } from './zns-template-management/zns-template/zns-template.component';
import { ParameterComponent } from './zns-template-management/parameter/parameter.component';

export const znsTemplateRoutes: Route[] = [
  { path: 'zns-template', component: ZnsTemplateComponent },
  { path: 'parameter', component: ParameterComponent },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'zns-template',
  },
];
