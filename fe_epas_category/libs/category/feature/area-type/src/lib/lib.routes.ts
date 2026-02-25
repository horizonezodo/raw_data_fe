import { Route } from '@angular/router';
import { AreaTypeComponent } from './area-type/area-type.component';
import { AreaTypeDetailComponent } from './area-type/area-type-detail/area-type-detail.component';

export const areaTypeRoutes: Route[] = [
  {
    path: '',
    component: AreaTypeComponent,
  },
  { path: ':id', component: AreaTypeDetailComponent },
];
