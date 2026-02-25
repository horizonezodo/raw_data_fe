import { Component, Input } from '@angular/core';
import { DashboardReport } from 'data-access';

@Component({
  selector: 'lib-core-report',
  templateUrl: './core-report.component.html',
  styleUrls: ['./core-report.component.scss'],
})
export class CoreReportComponent {
  @Input() report: DashboardReport;
}
