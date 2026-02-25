import { Route } from '@angular/router';

import { SystemParamComponent } from './system-param/system-param.component';

export const manageParamRoute: Route[] = [
  {
    path: 'system-param',
    component: SystemParamComponent,
  },
];
