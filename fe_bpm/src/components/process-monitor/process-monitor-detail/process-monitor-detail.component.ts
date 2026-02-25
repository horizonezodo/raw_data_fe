import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { BpmnViewComponent } from '../bpmn/bpmn-view.component';
import { ReplaySubject, takeUntil } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { CommonModule, Location } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { StepComponent } from '../step/step.component';
import { BtnComponent, ToastService } from '@epas/core';
import { HistoricProcessInstanceModel } from '@/interfaces/historic-process-instance.interface';
import { ProcessMonitorService } from '@/services/process-monitor.service';
import { HistoricActivityInstanceModel } from '@/interfaces/historic-activity-instance.interface';

@Component({
  selector: 'app-process-monitor-detail',
  templateUrl: './process-monitor-detail.component.html',
  styleUrls: ['./process-monitor-detail.component.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule,
    MatIconModule,
    FormsModule,
    MatButtonModule,
    BtnComponent,
    MatExpansionModule,
    StepComponent,
    BpmnViewComponent,
  ],
})
export class ProcessMonitorDetailComponent implements OnInit, OnDestroy {
  @ViewChild('bpmnViewer') bpmnViewer!: BpmnViewComponent;
  title = 'Thông tin chi tiết quy trình';
  bpmnXml = '';

  pageSize = 10;
  currentPage = 0;
  totalItems = 0;
  isLoading = true;
  key!: string;
  typeService!: string;

  public historicProcessInst!: HistoricProcessInstanceModel;
  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  private readonly toastService = inject(ToastService);
  private readonly location = inject(Location);
  private readonly route = inject(ActivatedRoute);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly processMonitorService = inject(ProcessMonitorService);

  constructor() {
    this.route.queryParams.subscribe((params) => {
      const rowData = params['row'];
      if (rowData) {
        this.historicProcessInst = JSON.parse(rowData);
      }
      this.typeService = params['typeService'];
    });
  }

  ngOnInit(): void {
    this.getBpmnProcess();
    this.getActivityInstance();
    this.getVariableProcess();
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
        error: () => {
          this.toastService.showError('Lỗi tải dữ liệu', 'Lỗi');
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
        error: () => {
          this.toastService.showError('Lỗi tải dữ liệu', 'Lỗi');
          this.cdr.detectChanges();
        },
      });
  }
  jsonString!: string;
  getVariableProcess() {
    this.processMonitorService
      .getListVariable(this.historicProcessInst.id)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.jsonString = JSON.stringify(res.data, null, 2);

          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi tải dữ liệu', 'Lỗi');
          this.cdr.detectChanges();
        },
      });
  }

  close() {
    this.location.back();
  }

  currentZoom = 1;
  currentZoomDisplay = '1:1';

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
    const toFraction = (decimal: number, precision = 1000): [number, number] => {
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
