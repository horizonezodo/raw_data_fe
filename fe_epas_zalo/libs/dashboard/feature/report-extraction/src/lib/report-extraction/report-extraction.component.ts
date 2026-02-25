import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Router } from '@angular/router';

import { ToastService } from '@mfe/service-common';
import {
  ReportExtractionService,
  DynamicFormService,
  FrameForms,
  ReportParamConfig,
} from 'admin/data-access';

import { ReplaySubject, takeUntil } from 'rxjs';

@Component({
  selector: 'lib-report-extraction',
  templateUrl: './report-extraction.component.html',
  styleUrls: ['./report-extraction.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportExtractionComponent implements OnInit, OnDestroy {
  constructor(
    private dynSrv: DynamicFormService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService,
    private reportExtractionService: ReportExtractionService
  ) {}
  private readonly destroyed$ = new ReplaySubject<boolean>(1);

  forms!: FrameForms;

  titleHeader = 'Thông tin Khai thác & Báo cáo';
  isLoading = false;
  selectedReportTitle: string = '';
  selectedReportCode: string = '';
  treeReportGroup: any[] = [];
  reportParamConfig: ReportParamConfig[] = [];

  ngOnInit(): void {
    this.loadReportGroup();
    this.forms = this.dynSrv.build(this.reportParamConfig);
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }

  loadReportGroup() {
    this.isLoading = true;

    this.reportExtractionService
      .getReportGroup()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.treeReportGroup = res.data.map((item: any) => ({
            name: item.reportGroupName,
            expanded: false,
            children: item.reports.map((report: any) => ({
              name: report.reportCodeName,

              reportCode: report.reportCode,
              reportGroupCode: report.reportGroupCode,
              reportCodeName: report.reportCodeName,
              reportGroupName: report.reportGroupName,
              dataSourceType: report.dataSourceType,
              templateCode: report.templateCode,
              reportSource: report.reportSource,
            })),
          }));
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.toastService.showError(
            'Lỗi khi tải danh sách báo cáo',
            err?.message || 'Errors'
          );
          this.isLoading = false;
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        },
      });
  }

  loadParameterBinding() {
    if (!this.selectedReportCode) {
      this.toastService.showWarning('Vui lòng chọn báo cáo!');
      return;
    }
    this.isLoading = true;
    this.reportExtractionService
      .getParameterBinding(this.selectedReportCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.reportParamConfig = res.data;
          this.forms = this.dynSrv.build(this.reportParamConfig);
          this.isLoading = false;
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.toastService.showError(
            'Lỗi khi tải tham số báo cáo',
            err?.message || 'Errors'
          );
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  onTreeNodeClick(node: any): void {
    if (node.children && node.children.length > 0) {
      this.selectedReportTitle = '';
      this.selectedReportCode = '';
      return;
    }
    this.selectedReportTitle = node?.reportCodeName || '';
    this.selectedReportCode = node?.reportCode || '';
    this.forms = this.dynSrv.build([]);
    this.cdr.markForCheck();
    this.loadParameterBinding();
  }

  onViewReport() {
    if (!this.selectedReportTitle) {
      this.toastService.showWarning(
        'Vui lòng chọn một báo cáo trước khi xem chi tiết!'
      );
      return;
    }
    this.router.navigate(['/report-extraction/detail'], {
      state: {
        title: this.selectedReportTitle,
        reportCode: this.selectedReportCode,
      },
    });
  }
}
