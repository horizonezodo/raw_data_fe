import {
  ChangeDetectorRef,
  Component,
  Input,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';

import { ColumnsTbbeConfig, SearchChangedEvent, TbbeConfig } from 'tb-be';
import { ReplaySubject, takeUntil } from 'rxjs';
import { ToastService } from '@mfe/service-common';
import {
  HistoricActivityInstanceModel,
  ProcessMonitorService,
} from 'data-access';
import { ColumnsTbfeConfig, TbfeConfig } from 'tb-fe';
import { MatAccordion } from '@angular/material/expansion';

@Component({
  selector: 'lib-step',

  templateUrl: './step.component.html',
  styleUrls: ['./step.component.sass'],
})
export class StepComponent implements OnInit {
  @Input() id: string;

  @ViewChild(MatAccordion) accordion: MatAccordion;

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

  constructor(
    private processMonitorService: ProcessMonitorService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    const params: any = {
      processInstanceId: this.id,
    };
    this.processMonitorService.getActivityInstance(params).subscribe({
      next: (res) => {
        this.historicActivityInstance = res.data;

        this.historicActivityInstance.forEach((item) => {
          item.startTimeFormat = this.formatDateTime(item.startTime);
          item.endTimeFormat = this.formatDateTime(item.endTime);
          if (item.endTime != null) {
            item.state = 'Hoàn thành';
          } else {
            item.state = 'Đang thực hiện';
          }
        });
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
        this.toastService.showError('Lỗi lấy dữ liệu', 'Error');
      },
    });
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
}
