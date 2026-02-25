import { ScheduleLog } from '@/interfaces/schedule-log.interface';
import { SquartzJobService } from '@/services/schedule.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import {
  ColumnsTbbeConfig,
  PageableRequest,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';

import { finalize } from 'rxjs';

@Component({
  selector: 'app-schedule-log',
  imports: [CommonModule, TbBeComponent, TitleFlexComponent],
  templateUrl: './schedule-log.component.html',
  styleUrl: './schedule-log.component.scss',
})
export class ScheduleLogComponent implements OnInit {
  private readonly squartzJobService = inject(SquartzJobService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);

  isLoading = false;
  scheduleLogs: ScheduleLog[] = [];

  pageSizes = [5, 10, 25, 100];
  pageSize = 10;
  totalElements = 0;
  currentPage = 0;
  searchFilter: PageableRequest = {
    page: this.currentPage,
    size: this.pageSize,
  };

  title = 'Danh sách Logs';
  tbConfig: TbbeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    showHeader: true,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'jobName', label: 'Job Name' },
    { key: 'cronExpression', label: 'cronExpression' },
    { key: 'status', label: 'status' },
    { key: 'resultMessage', label: 'resultMessage' },
    { key: 'startedAt', label: 'startedAt', format: 'yyyy-MM-dd HH-mm-ss' },
    { key: 'finishedAt', label: 'finishedAt' },
  ];

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    this.isLoading = true;
    this.squartzJobService
      .jobLog(this.searchFilter)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        }),
      )
      .subscribe({
        next: (res: any) => {
          this.scheduleLogs = res.data.content;
          this.totalElements = res.data.totalElements;
        },
        error: () => {
          this.toastService.showError('Lỗi lấy dữ liệu', 'Error');
        },
      });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.currentPage = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchFilter = {
      ...this.searchFilter,
      page: this.currentPage,
      size: this.pageSize,
    };
    this.getData();
  }
}
