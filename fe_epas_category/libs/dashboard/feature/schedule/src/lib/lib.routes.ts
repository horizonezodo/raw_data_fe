import { Route } from '@angular/router';
import {DefinitionJobComponent} from "./definition-job/definition-job.component";
import {ManageLogComponent} from "./manage-log/manage-log.component";

export const
  dashboardFeatureScheduleRoutes: Route[] = [
  {
    path: 'definition-job',
    component: DefinitionJobComponent
  },
  {
    path: 'manage-log',
    component: ManageLogComponent
  },
];
