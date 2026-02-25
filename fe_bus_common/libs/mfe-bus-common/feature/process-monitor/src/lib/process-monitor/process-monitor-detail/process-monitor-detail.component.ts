import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { BpmnViewComponent } from '../bpmn/bpmn-view.component';
import { ReplaySubject, takeUntil } from 'rxjs';
import {
  Columns,
  OptionTable,
  SearchFilter,
  ToastService,
} from '@mfe/service-common';
import {
  ProcessMonitorService,
  HistoricProcessInstanceModel,
  HistoricActivityInstanceModel,
} from 'data-access';

import { ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';

@Component({
  selector: 'lib-process-monitor-detail',
  templateUrl: './process-monitor-detail.component.html',
  styleUrls: ['./process-monitor-detail.component.scss'],
})
export class ProcessMonitorDetailComponent implements OnInit, OnDestroy {
  @ViewChild('bpmnViewer') bpmnViewer!: BpmnViewComponent;
  title = 'Thông tin chi tiết quy trình';
  titleBpmn = 'Chi tiết quy trình';
  bpmnXml: string = '';

  pageSize: number = 10;
  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;
  pageChange: string;
  readonly pageSizes = [5, 10, 25, 100];
  searchFilter = new SearchFilter();
  isNewSearch: string;
  key: string;

  options: OptionTable = {
    sort: true,
    paginator: true,
    selectAll: false,
    selectOne: false,
    deleteAll: false,
    search: true,
  };

  columns: Columns[] = [
    { name: 'procInstId', label: 'ID quy trình' },
    { name: 'actName', label: 'Tên quy trình', type: 'link' },
    { name: 'startTimeFormat', label: 'Thời gian tạo' },
    { name: 'endTimeFormat', label: 'Thời gian cập nhật' },
    { name: 'state', label: 'Trạng thái' },
  ];

  public historicProcessInst: HistoricProcessInstanceModel;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private toastService: ToastService,
    private location: Location,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private processMonitorService: ProcessMonitorService
  ) {
    this.route.queryParams.subscribe((params) => {
      const rowData = params['row'];
      if (rowData) {
        this.historicProcessInst = JSON.parse(rowData);
      }
    });
  }

  ngOnInit(): void {
    this.getBpmnProcess();
    this.getActivityInstance();
    this.getVariableProcess();
  }

  formatDateTime(date: Date | string | null | undefined): string {
    if (!(date instanceof Date) && typeof date !== 'string') {
      return '';
    }

    const d = date instanceof Date ? date : new Date(date);

    if (isNaN(d.getTime())) {
      return '';
    }

    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = String(d.getFullYear());
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');

    return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
  }

  getBpmnProcess() {
    this.processMonitorService
      .getBpmnProcess(this.historicProcessInst.id)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          const blob: Blob = res.body; // lấy blob từ response
          const reader = new FileReader();

          reader.onload = () => {
            this.bpmnXml = reader.result as string;
            this.cdr.detectChanges();
          };

          reader.readAsText(blob, 'utf-8');
          this.cdr.detectChanges();
        },
        error: (e) => {
          this.toastService.showError(e.error.message, 'Failure');

          this.cdr.detectChanges();
        },
      });
  }

  historicActivityInstance: HistoricActivityInstanceModel[] = [];
  getActivityInstance() {
    const params: any = {
      processInstanceId: this.historicProcessInst.id,
    };
    this.processMonitorService
      .getActivityInstance(params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.historicActivityInstance = res.data;

          this.cdr.detectChanges();
        },
        error: (e) => {
          this.toastService.showError(e.error.message, 'Failure');
          this.cdr.detectChanges();
        },
      });
  }
  jsonString: string;
  getVariableProcess() {
    this.processMonitorService
      .getListVariable(this.historicProcessInst.id)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.jsonString = JSON.stringify(res.data, null, 2);

          this.cdr.detectChanges();
        },
        error: (e) => {
          this.toastService.showError(e.error.message, 'Failure');
          this.cdr.detectChanges();
        },
      });
  }

  close() {
    this.location.back();
  }

  currentZoom: number = 1;
  currentZoomDisplay: string = '1:1';

  zoomIn() {
    this.currentZoom *= 1.1;
    this.bpmnViewer.zoom(1.1);
    this.updateZoomDisplay();
  }

  zoomOut() {
    this.currentZoom /= 1.1;
    this.bpmnViewer.zoom(0.9);
    this.updateZoomDisplay();
  }
  updateZoomDisplay() {
    const toFraction = (
      decimal: number,
      precision = 1000
    ): [number, number] => {
      const numerator = Math.round(decimal * precision);
      const denominator = precision;

      const gcd = (a: number, b: number): number => {
        return b === 0 ? a : gcd(b, a % b);
      };

      const divisor = gcd(numerator, denominator);
      return [numerator / divisor, denominator / divisor];
    };

    const [a, b] = toFraction(this.currentZoom);
    this.currentZoomDisplay = `${a}:${b}`;
  }

  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
