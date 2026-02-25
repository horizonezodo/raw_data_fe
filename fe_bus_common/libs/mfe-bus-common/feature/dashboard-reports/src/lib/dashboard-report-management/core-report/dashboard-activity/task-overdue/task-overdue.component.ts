import {
  ChangeDetectorRef,
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { ColumnsTbbeConfig, SearchChangedEvent, TbbeConfig } from 'tb-be';
import { filterOptionsDefault } from 'constants';
import {
  DashboardActivityService,
  ParameterService,
  Task,
  TaskSearch,
  TodoTaskProps,
} from 'data-access';
import { MatDialog } from '@angular/material/dialog';
import { TodoTaskComponent } from '../todo-task/todo-task.component';
import { MODAL_SIZE } from 'regex';

@Component({
  selector: 'lib-task-overdue',
  templateUrl: './task-overdue.component.html',
  styleUrls: ['./task-overdue.component.scss'],
})
export class TaskOverdueComponent implements OnInit, OnChanges {
  @Input() orgCode: string;

  slaOverdueDays: string = '';

  constructor(
    private daService: DashboardActivityService,
    private parameterService: ParameterService,
    private md: MatDialog,
    private cdr: ChangeDetectorRef
  ) {}

  options = filterOptionsDefault;
  tableData: Task[];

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
        console.error(
          'Không lấy được thông tin parameter SLA_OVERDUE_DAYS',
          err
        );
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
    this.searchTerm = dataSearch.searchTerm;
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
              }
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
      ...(data || {}),
      orgCode: this.orgCode,
      slaOverdueDays: this.slaOverdueDays,
    };
    const dialogRef = this.md.open(TodoTaskComponent, {
      data: mergedData,
      width: MODAL_SIZE.FULL_SCREEN.width,
      height: MODAL_SIZE.FULL_SCREEN.height,
      maxWidth: MODAL_SIZE.FULL_SCREEN.maxWidth,
    });

    // dialogRef.afterClosed().subscribe((result) => {
    //   if (res) {
    //   }
    // });
  }
}
