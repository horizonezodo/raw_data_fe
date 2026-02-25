import { Route } from '@angular/router';

export const routes: Route[] = [
  {
    path: '',
    loadComponent: () =>
      import('@/components/test-ui/test-ui.component').then((m) => m.TestUiComponent),
  },
  {
    path: 'users',
    loadComponent: () => import('@/components/users/users.component').then((m) => m.UsersComponent),
  },
  {
    path: 'roles',
    loadComponent: () => import('@/components/roles/roles.component').then((m) => m.RolesComponent),
  },
  {
    path: 'groups',
    loadComponent: () =>
      import('@/components/groups/groups.component').then((m) => m.GroupsComponent),
  },
  {
    path: 'clients',
    loadChildren: () => import('@/components/clients/clients.route').then((m) => m.clientRoutes),
  },
  {
    path: 'remote-mfe',
    loadComponent: () =>
      import('@/components/remotes-mfe/remotes-mfe.component').then((m) => m.RemotesMfeComponent),
  },
  {
    path: 'general-config',
    loadComponent: () =>
      import('@/components/general-config/general-config.component').then(
        (m) => m.GeneralConfigComponent,
      ),
  },
  {
    path: 'schedule-log',
    loadComponent: () =>
      import('@/components/schedule/schedule-log/schedule-log.component').then(
        (m) => m.ScheduleLogComponent,
      ),
  },
  {
    path: 'definition-job',
    loadComponent: () =>
      import('@/components/schedule/schedule-job/schedule-job.component').then(
        (m) => m.ScheduleJobComponent,
      ),
  },
  {
    path: 'email-template',
    loadComponent: () =>
      import('@/components/email/template-email/template-email.component').then(
        (m) => m.TemplateEmailComponent,
      ),
  },
  {
    path: 'email-log',
    loadComponent: () =>
      import('@/components/email/email-log/email-log.component').then((m) => m.EmailLogComponent),
  },
  {
    path: 'email-sender-config',
    loadComponent: () =>
      import('@/components/email/email-sender-config/email-sender-config.component').then(
        (m) => m.EmailSenderConfigComponent,
      ),
  },
  {
    path: 'management-menu',
    loadComponent: () =>
      import('@/components/management-menu/management-menu.component').then(
        (m) => m.ManagementMenuComponent,
      ),
  },
  {
    path: 'system-param',
    loadComponent: () =>
      import('@/components/system-param/system-param.component').then(
        (m) => m.SystemParamComponent,
      ),
  },
  {
    path: 'template-file',
    loadComponent: () =>
      import('@/components/template-file/template-file.component').then(
        (m) => m.ManagementTempalteFileComponent,
      ),
  },
  {
    path: 'resource-management',
    loadComponent: () =>
      import('@/components/resource/resource.component').then((m) => m.ResourceComponent),
  },
  {
    path: 'title',
    loadComponent: () => import('@/components/title/title.component').then((m) => m.TitleComponent),
  },
  {
    path: 'position',
    loadComponent: () =>
      import('@/components/position/position.component').then((m) => m.PositionComponent),
  },
  {
    path: 'credit',
    loadComponent: () =>
      import('@/components/credit/credit.component').then((m) => m.CreditComponent),
  },
  {
    path: 'ward',
    loadComponent: () => import('@/components/ward/ward.component').then((m) => m.WardComponent),
  },
  {
    path: 'province',
    loadComponent: () =>
      import('@/components/province/province.component').then((m) => m.ProvinceComponent),
  },

  {
    path: 'usage-log',
    loadComponent: () =>
      import('@/components/usage-log/usage-log.component').then((m) => m.UsageLogComponent),
  },
  {
    path: 'sys-working-hour',
    loadComponent: () =>
      import('@/components/com-sys-working-hour/com-sys-working-hour.component').then(
        (m) => m.SysWorkingHourComponent,
      ),
  },
  {
    path: 'working-date',
    loadComponent: () =>
      import('@/components/working-date/working-date.component').then(
        (m) => m.WorkingCalendarComponent,
      ),
  },
  {
    path: 'holiday',
    loadComponent: () =>
      import('@/components/holiday/holiday.component').then((m) => m.HolidayComponent),
  },
  {
    path: 'tenant',
    loadComponent: () =>
      import('@/components/tenant/tenant.component').then((m) => m.TenantComponent),
  },
  {
    path: 'inf-industry',
    loadComponent: () => import('@/components/inf-industry/inf-industry.component').then((m) => m.InfIndustryComponent),
  },
  {
    path: 'cfg-economic-type',
    loadComponent: () =>
      import('@/components/economic-type/economic-type.component').then((m) => m.EconomicTypeComponent),
  },
  {
    path: 'area',
    loadComponent: () => import('@/components/area/area.component').then((m) => m.AreaComponent)
  },
  {
    path: 'area-type',
    loadComponent: () => import('@/components/area-type/area-type.component').then((m) => m.AreaTypeComponent)
  },
];
