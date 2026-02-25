import { Route } from '@angular/router';

import { ProvinceComponent } from './province/province.component';
import { WardComponent } from './ward/ward.component';

export const addressRoutes: Route[] = [
  // { path: 'countries', component: CountriesComponent },
  // { path: 'provinces', component: ProvincesComponent },
  // { path: 'districts', component: DistrictsComponent },
  // { path: 'wards', component: WardsComponent },
  // { path: 'institutions', component: InstitutionsComponent },
  // { path: 'areas', component: AreaComponent },
  { path: 'province', component: ProvinceComponent },
  { path: 'ward', component: WardComponent },
];
