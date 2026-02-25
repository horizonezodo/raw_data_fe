import {
  ChangeDetectorRef,
  Component,
  inject,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';

import { MatDialog } from '@angular/material/dialog';
import { TodoTaskComponent } from '../todo-task/todo-task.component';
import { DashboardActivityService } from '@/services/dashboard-activity.service';
import { Task, TodoTaskProps } from '@/interfaces/dashboard-activity.interface';
import {
  TbbeConfig,
  ColumnsTbbeConfig,
  SearchChangedEvent,
  MODAL_SIZE,
  TitleFilterDateComponent,
  TbBeComponent
} from '@epas/core';
import { ParameterService } from '@/services/parameter.service';
import { filterOptionsDefault } from '@/constants/filter-option-default.constant';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'lib-task-overdue',
  imports: [CommonModule, TitleFilterDateComponent, TbBeComponent],
  templateUrl: './task-overdue.component.html',
})
export class TaskOverdueComponent implements OnInit, OnChanges {
  @Input() orgCode!: string;

  slaOverdueDays: string = '';

  private readonly daService = inject(DashboardActivityService);
  private readonly parameterService = inject(ParameterService);
  private readonly md = inject(MatDialog);
  private readonly cdr = inject(ChangeDetectorRef);

  options = filterOptionsDefault;
  tableData: Task[] = [];

  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 0;
  isLoading: boolean = false;

  tbConfig: TbbeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: false,
    search: true,
    stt: false,
    emitOnSortChange: false,
    showHeader: false,
    showTotalRecord: false,
  };

  columns: ColumnsTbbeConfig[] = [
    {
      key: 'assignee',
      label: 'Người được giao',
      type: 'link',
      width: '150px',
      onClick: (row: Task) => this.handleColumnClick('assignee', row),
    },
    {
      key: 'notStarted',
      label: 'Chưa thực hiện',
      type: 'link',
      width: '100px',
      onClick: (row: Task) => this.handleColumnClick('notStarted', row),
    },
    {
      key: 'inProgress',
      label: 'Đang thực hiện',
      type: 'link',
      width: '100px',
      onClick: (row: Task) => this.handleColumnClick('inProgress', row),
    },
    {
      key: 'total',
      label: 'Tổng cộng',
      type: 'link',
      width: '100px',
      onClick: (row: Task) => this.handleColumnClick('total', row),
    },
  ];

  get title() {
    return 'Công việc quá hạn ' + this.slaOverdueDays + ' ngày';
  }

  ngOnInit(): void {
    this.loadSlaOverdueDays();
    this.loadTaskOverdue();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['orgCode'] && !changes['orgCode'].firstChange) {
      this.loadTaskOverdue();
    }
  }

  loadSlaOverdueDays() {
    const paramCode = 'SLA_OVERDUE_DAYS';
    this.parameterService.getParameterByCode(paramCode).subscribe({
      next: (res) => {
        this.slaOverdueDays = res.paramValue;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Không lấy được thông tin parameter SLA_OVERDUE_DAYS', err);
      },
    });
  }

  loadTaskOverdue() {
    this.isLoading = true;

    this.daService.getTaskOverdue(this.orgCode).subscribe({
      next: (data: any) => {
        this.tableData = data.content;
        this.totalElements = data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchTerm = dataSearch.searchTerm ?? '';
    this.loadTaskOverdue();
  }

  handleColumnClick(columnKey: string, row: Task): void {
    switch (columnKey) {
      case 'assignee':
      case 'total':
        this.openModal(
          row.isAssigned
            ? {
                username: row.assigneeUsername,
                listBusinessStatus: ['UNASSIGNED', 'ACTIVE'],
              }
            : {
                ruleCode: row.assigneeRuleCode,
                listBusinessStatus: ['UNASSIGNED', 'ACTIVE'],
              },
        );
        break;

      case 'notStarted':
        this.openModal({
          username: row.assigneeUsername,
          listBusinessStatus: ['UNASSIGNED'],
        });
        break;

      case 'inProgress':
        this.openModal({
          username: row.assigneeUsername,
          listBusinessStatus: ['ACTIVE'],
        });
        break;
      default:
        console.warn(`Unhandled column key: ${columnKey}`);
    }
  }

  openModal(data?: TodoTaskProps): void {
    const mergedData = {
      ...data,
      orgCode: this.orgCode,
      slaOverdueDays: this.slaOverdueDays,
    };
    this.md.open(TodoTaskComponent, {
      data: mergedData,
      ...MODAL_SIZE.FULL_SCREEN,
    });

  }
}
