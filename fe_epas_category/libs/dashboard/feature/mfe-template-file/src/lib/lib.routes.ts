import { Route } from '@angular/router';
import { TempalteFileDetailComponent } from './management-tempalte-file/tempalte-file-detail/tempalte-file-detail.component';
import { ManagementTempalteFileComponent } from './management-tempalte-file/management-tempalte-file.component';


export const mfeTemplateFileRoutes: Route[] = [
  {
    path: '',
    component: ManagementTempalteFileComponent
  },
  {
    path: 'detail',
    component: TempalteFileDetailComponent
  },
];
