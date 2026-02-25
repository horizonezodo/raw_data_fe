import { Route } from '@angular/router';
import { EmailLogComponent } from './email-log/email-log.component';
import { EmailTemplateComponent } from './email-template/email-template.component';
import { EmailSenderConfigComponent } from './email-sender-config/email-sender-config.component';

export const mfeEmailRoutes: Route[] = [
  {
    path: 'email-template',
    component: EmailTemplateComponent,
  },
  {
    path: 'email-log',
    component: EmailLogComponent,
  },
  {
    path: 'email-sender-config',
    component: EmailSenderConfigComponent,
  },
  {
    path: '**',
    redirectTo: 'email-template',
  },
];
