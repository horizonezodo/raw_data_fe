import { ChangeDetectorRef, Component, inject, Input, OnInit, ViewChild } from '@angular/core';
import { MatAccordion, MatExpansionModule } from '@angular/material/expansion';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { ColumnsTbfeConfig, TbFeComponent, TbfeConfig, ToastService } from '@epas/core';
import { HistoricActivityInstanceModel } from '@/interfaces/historic-activity-instance.interface';
import { ProcessMonitorService } from '@/services/process-monitor.service';

@Component({
  selector: 'app-step',
  templateUrl: './step.component.html',
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule,
    MatIconModule,
    FormsModule,
    MatButtonModule,
    TbFeComponent,
    MatExpansionModule,
  ],
})
export class StepComponent implements OnInit {
  @Input() id!: string;
  @Input() typeService!: string;
  @ViewChild(MatAccordion) accordion!: MatAccordion;

  isLoading = true;
  historicActivityInstance: HistoricActivityInstanceModel[] = [];
  options: TbfeConfig = {
    sort: true,
    paginator: true,
    selectedOne: false,
    add: false,
    downloadExcel: false,
    search: true,
    viewColumn: true,
    showHeader: true,
  };
  columns: ColumnsTbfeConfig[] = [
    { key: 'id', label: 'ID bước' },
    { key: 'activityName', label: 'Tên bước' },
    { key: 'startTimeFormat', label: 'Thời gian tạo' },
    { key: 'endTimeFormat', label: 'Thời gian hoàn thành' },
    { key: 'state', label: 'Trạng thái' },
  ];

  private readonly processMonitorService = inject(ProcessMonitorService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    const params: any = {
      processInstanceId: this.id,
    };
    this.processMonitorService.getActivityInstance(params).subscribe({
      next: (res: any) => {
        this.historicActivityInstance = res.data;

        for(const item of this.historicActivityInstance) {
          item.startTimeFormat = this.formatDateTime(item.startTime);
          item.endTimeFormat = this.formatDateTime(item.endTime);
          if (item.endTime !== null && item.endTime !== undefined) {
            item.state = 'Hoàn thành';
          } else {
            item.state = 'Đang thực hiện';
          }
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
        this.toastService.showError('Lỗi lấy dữ liệu', 'Lỗi');
      },
    });
  }

  formatDateTime(date: Date | string | null | undefined): string {
    if (!(date instanceof Date) && typeof date !== 'string') {
      return '';
    }
    const d = date instanceof Date ? date : new Date(date);
    if (Number.isNaN(d.getTime())) {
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
}
