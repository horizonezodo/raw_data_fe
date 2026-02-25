import { Routes } from '@angular/router';
import { authRoutes } from '../components/auth/auth.routes';
import { errorRoutes } from '../components/error/error.routes';
import { authGuard } from '../helpers/auth.guard';
import { LayoutComponent } from '../components/layout/layout.component';
import { ErrorComponent } from '../components/error/error.component';
import { HomeComponent } from '../components/home/home.component';

export const routes: Routes = [
  {
    path: '',
    canActivate: [authGuard],
    component: LayoutComponent,
    children: [
      {
        path: '',
        component: HomeComponent,
      },
    ],
  },
  ...authRoutes,
  ...errorRoutes,
  {
    path: '**',
    component: ErrorComponent,
    data: { code: '404' },
  },
];
