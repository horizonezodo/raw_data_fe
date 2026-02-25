import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  NgZone,
  ChangeDetectionStrategy,
} from '@angular/core';

import { ToastService } from '@mfe/service-common';
import {
  ReportExtractionService,
  DynamicFormService,
  FrameForms,
  ReportParamConfig,
  ReportExportRequest,
} from 'admin/data-access';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

import { ReplaySubject, takeUntil } from 'rxjs';

@Component({
  selector: 'lib-report-extraction-detail',
  templateUrl: './report-extraction-detail.component.html',
  styleUrls: ['./report-extraction-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportExtractionDetailComponent implements OnInit, OnDestroy {
  constructor(
    private sanitizer: DomSanitizer,
    private dynSrv: DynamicFormService,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService,
    private reportExtractionService: ReportExtractionService,
    private ngZone: NgZone
  ) {
    const state = history.state;
    if (state && state.title) {
      this.title = state.title;
    }
    if (state && state.reportCode) {
      this.reportCode = state.reportCode;
    }
  }
  private readonly destroyed$ = new ReplaySubject<boolean>(1);

  title = '';
  reportCode = '';
  isLoading = true;
  forms!: FrameForms;
  reportParamConfig: ReportParamConfig[] = [];
  reportUrl: SafeResourceUrl | null = null;
  selectedFormat = 'pdf';
  pdfLoading = false;

  ngOnInit(): void {
    // Khởi tạo forms với tham số rỗng để tránh lỗi null
    this.forms = this.dynSrv.build([]);
    this.cdr.markForCheck();

    if (this.reportCode) {
      this.loadParameterBinding();
    }
  }

  ngOnDestroy() {
    if (this.reportUrl) {
      // Giải phóng URL khi component bị hủy
      const url = (this.reportUrl as any).changingThisBreaksApplicationSecurity;
      if (url?.startsWith('blob:')) {
        URL.revokeObjectURL(url);
      }
    }
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }

  loadParameterBinding() {
    if (!this.reportCode) {
      this.toastService.showWarning('Vui lòng chọn báo cáo!');
      return;
    }
    this.isLoading = true;
    this.reportExtractionService
      .getParameterBinding(this.reportCode)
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
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        },
      });
  }

  viewReport() {
    // if (!this.reportCode) {
    //   this.toastService.showWarning('Không tìm thấy mã báo cáo!');
    //   return;
    // }

    // Lấy các tham số từ form
    // const extractCondValues = this.forms?.extractCond?.getValues() || {};
    // const detailScopeValues = this.forms?.detailScope?.getValues() || {};

    // Tạo đối tượng params
    const params = {
      reportName: this.title,
      // ...extractCondValues,
      // ...detailScopeValues,
    };

    const exportRequest: ReportExportRequest = {
      reportCode: 'JASPER_TEST',
      // reportCode: this.reportCode,
      format: this.selectedFormat,
      params: params,
    };

    this.isLoading = true;
    this.pdfLoading = true;
    // Đặt reportUrl về null trước để iframe được refresh hoàn toàn
    this.reportUrl = null;
    this.cdr.markForCheck();
    this.cdr.detectChanges();

    // Sử dụng getExportFileAsBlob để nhận response dạng Blob
    this.reportExtractionService
      .getExportFileAsBlob(exportRequest)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (blob: Blob) => {
          // Tạo URL tạm thời từ Blob
          const blobUrl = URL.createObjectURL(blob);

          // Sử dụng ngZone để đảm bảo cập nhật UI
          this.ngZone.run(() => {
            this.reportUrl =
              this.sanitizer.bypassSecurityTrustResourceUrl(blobUrl);
            this.isLoading = false;
            this.cdr.markForCheck();
            this.cdr.detectChanges();
          });
        },
        error: (err) => {
          this.ngZone.run(() => {
            this.toastService.showError(
              'Lỗi khi tải báo cáo',
              err?.message || 'Errors'
            );
            this.isLoading = false;
            this.pdfLoading = false;
            this.cdr.markForCheck();
            this.cdr.detectChanges();
          });
        },
      });
  }

  // Phương thức xử lý sự kiện khi iframe load thành công
  onIframeLoad() {
    this.pdfLoading = false;
    this.cdr.markForCheck();
    this.cdr.detectChanges();
  }

  // getFileType(format: string): string {
  //   switch (format) {
  //     case 'pdf':
  //       return 'application/pdf';
  //     case 'xlsx':
  //       return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  //     case 'docx':
  //       return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  //     default:
  //       return 'application/pdf';
  //   }
  // }

  // setFormat(format: string) {
  //   this.selectedFormat = format;
  // }
}
