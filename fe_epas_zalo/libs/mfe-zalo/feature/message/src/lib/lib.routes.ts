import { Route } from '@angular/router';
import { MessageComponent } from './message/message.component';
import { DataMiningComponent } from './data-mining/data-mining.component';

export const MessageRoutes: Route[] = [
  { path: 'message-list', component: MessageComponent },
  { path: 'data-mining', component: DataMiningComponent },
  { path: '', pathMatch: 'full', redirectTo: 'message-list' },
];
