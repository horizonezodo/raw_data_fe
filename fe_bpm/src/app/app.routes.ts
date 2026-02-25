import { Route } from '@angular/router';

export const routes: Route[] = [
  {
    path: '',
    loadComponent: () => import('@/components/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'transaction-inbox',
    loadComponent: () =>
      import('@/components/transaction/inbox/transaction-inbox.component').then(
        (m) => m.TransactionInboxComponent,
      ),
  },
  {
    path: 'transaction-outbox',
    loadComponent: () =>
      import('@/components/transaction/outbox/transaction-outbox.component').then(
        (m) => m.TransactionOutboxComponent,
      ),
  },
  {
    path: 'transaction-inquiry',
    loadComponent: () =>
      import('@/components/transaction/inquiry/transaction-inquiry.component').then(
        (m) => m.TransactionInquiryComponent,
      ),
  },
  {
    path: 'rule',
    loadComponent: () =>
      import('@/components/rule/card-dealing-rules.component').then(
        (m) => m.CardDealingRulesComponent,
      ),
  },
  {
    path: 'cfg-sla',
    loadComponent: () =>
      import('@/components/sla-process/sla-process.component').then((m) => m.SlaProcessComponent),
  },

  {
    path: 'process-monitor',
    loadChildren: () =>
      import('@/components/process-monitor/process.route').then((m) => m.processRoutes),
  },
  {
    path: 'monitor-task',
    loadComponent: () =>
      import('@/components/monitor-task/monitor-task.component').then(
        (m) => m.MonitorTaskComponent,
      ),
  },
  {
    path: 'cfg-txn-content',
    loadComponent: () =>
      import('@/components/txn-content/txn-content.component').then((m) => m.TxnContentComponent),
  },
  {
    path: 'dashboard-activity',
    loadComponent: () =>
      import('@/components/dashboard-activity/dashboard-activity.component').then(
        (m) => m.DashboardActivityComponent,
      ),
  },
];
