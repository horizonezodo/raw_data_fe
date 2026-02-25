import { Route } from '@angular/router';
import { SubscriberComponent } from "./subscriber/subscriber.component";
import { ZOAComponent } from './ZOA/ZOA.component';
import { ZaloAppComponent } from './zalo-app/zalo-app.component';


export const subscriberManagementRoutes: Route[] = [
    { path: 'subscriber', component: SubscriberComponent },
    { path: 'ZOA', component: ZOAComponent },
    { path: 'zalo-app', component: ZaloAppComponent },
    {
        path: '',
        pathMatch: 'full',
        redirectTo: 'subscriber'
    }
];
