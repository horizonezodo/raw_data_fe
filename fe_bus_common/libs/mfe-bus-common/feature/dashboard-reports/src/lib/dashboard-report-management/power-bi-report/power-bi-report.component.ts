import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  ViewChild
} from '@angular/core';
import { environment } from 'environment';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { DashboardReport } from 'data-access';

@Component({
  selector: 'lib-power-bi-report',
  templateUrl: './power-bi-report.component.html',
  styleUrls: ['./power-bi-report.component.scss']
})
export class PowerBiReportComponent implements OnInit, OnChanges {
  powerBiUrl: SafeResourceUrl | null | string = null;
  name: string = '';
  @ViewChild('tableauContainer', { static: false }) tableauContainer!: ElementRef;
  @Input() report: DashboardReport;

  constructor(
    private sanitizer: DomSanitizer,
    private cdr: ChangeDetectorRef,
  ) {
  }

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
    const base_url = environment.urlProxyPowerBi;
    if (this.report) {
      const path = this.report.reportSource;
      const fullUrl = base_url + '/Reports/powerbi/' + path + '?rs:embed=true';
      this.powerBiUrl = this.sanitizer.bypassSecurityTrustResourceUrl(fullUrl);
      this.cdr.detectChanges();

    }
  }
}
