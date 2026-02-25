import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { DashboardReport, TableauService } from 'data-access';
import { environment } from 'environment';
import { ToastService } from '@mfe/service-common';

@Component({
  selector: 'lib-tableau-report',
  templateUrl: './tableau-report.component.html',
  styleUrls: ['./tableau-report.component.scss'],
})
export class TableauReportComponent implements OnInit, OnChanges {
  tableauUrl: SafeResourceUrl | null | string = null;
  name: string = '';
  @ViewChild('tableauContainer', { static: false })
  tableauContainer!: ElementRef;
  @Input() report: DashboardReport;
  constructor(
    private sanitizer: DomSanitizer,
    private tableauService: TableauService,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    if (this.report) {
      this.getUrl();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['report'] && this.report) {
      this.getUrl();
    }
  }

  getUrl(): void {
    if (this.report) {
      const base_url = environment.urlProxyTableau;
      const path = this.report.reportSource;
      this.tableauService.getTicket().subscribe({
        next: (res) => {
          const fullUrl =
            base_url +
            res.data +
            '/views/' +
            path +
            '?:embed=y&:showVizHome=n&:toolbar=n&:tabs=n&:showAppBanner=false';

          this.tableauUrl =
            this.sanitizer.bypassSecurityTrustResourceUrl(fullUrl);
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.toastService.showError('Lỗi khi lấy dữ liệu: ', 'Error');
          console.error('Lỗi khi lấy dữ liệu: ', err);
        },
      });
    }
  }
}
