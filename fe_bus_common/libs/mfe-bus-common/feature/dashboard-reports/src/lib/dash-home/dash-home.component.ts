import { ChangeDetectorRef, Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ResponseData } from '@mfe/service-common';
import { DashboardReportService, DashboardReport } from 'data-access';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'lib-dash-home',
  templateUrl: './dash-home.component.html',
  styleUrls: ['./dash-home.component.scss'],
})
export class DashHomeComponent implements OnInit, OnDestroy {
  constructor(
    private drService: DashboardReportService,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}
  reportInfo: DashboardReport;
  title: string = 'Dashboard';
  subtitle: string = 'Thông tin dashboard';
  private destroy$ = new Subject<void>();
  ngOnInit(): void {
    this.subscribeToReportCode();
  }

  subscribeToReportCode(): void {
    this.route.queryParamMap
      .pipe(takeUntil(this.destroy$))
      .subscribe((params) => {
        const code = params.get('reportCode');
        if (code) {
          this.loadReport(code);
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadReport(reportCode: string) {
    this.drService.getByReportCode(reportCode).subscribe({
      next: (res: ResponseData<DashboardReport>) => {
        if (res.status === 200) {
          this.reportInfo = res.data;
          // this.subtitle = res.data.reportGroupName;
          this.cdr.detectChanges();
        }
      },
      error: (err) => {
        console.log(err);
      },
    });
  }
}
