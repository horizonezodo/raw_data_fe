import { Route } from '@angular/router';
import { ReportExtractionComponent } from './report-extraction/report-extraction.component';
import { ReportExtractionDetailComponent } from './report-extraction-detail/report-extraction-detail.component';

export const reportExtractionRoutes: Route[] = [
  { path: '', component: ReportExtractionComponent },
  { path: 'detail', component: ReportExtractionDetailComponent },
  {
    path: '**',
    pathMatch: 'full',
    redirectTo: '',
  },
];
