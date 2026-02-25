import {
  ChangeDetectorRef,
  Component,
  inject,
  Input,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { TodoTaskComponent } from '../todo-task/todo-task.component';
import { DashboardActivityService } from '@/services/dashboard-activity.service';
import { Task, TaskSearch, TodoTaskProps } from '@/interfaces/dashboard-activity.interface';
import {
  TbbeConfig,
  ColumnsTbbeConfig,
  SearchChangedEvent,
  MODAL_SIZE,
  TitleFilterDateComponent,
  TbBeComponent
} from '@epas/core';
import { filterOptionsDefault } from '@/constants/filter-option-default.constant';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'lib-general-activities',
  imports: [CommonModule, TitleFilterDateComponent, TbBeComponent],
  templateUrl: './general-activities.component.html',
})
export class GeneralActivitiesComponent implements OnChanges {
  @Input() orgCode!: string;

  private readonly daService = inject(DashboardActivityService);
  private readonly md = inject(MatDialog);
  private readonly cdr = inject(ChangeDetectorRef);

  title = 'Hoạt động chung';
  options = filterOptionsDefault;
  tableData: Task[] = [];
  filterDate: string = filterOptionsDefault[0].value;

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
      width: '70px',
      onClick: (row: Task) => this.handleColumnClick('notStarted', row),
    },
    {
      key: 'inProgress',
      label: 'Đang thực hiện',
      type: 'link',
      width: '70px',
      onClick: (row: Task) => this.handleColumnClick('inProgress', row),
    },
    {
      key: 'completed',
      label: 'Hoàn thành',
      type: 'link',
      width: '70px',
      onClick: (row: Task) => this.handleColumnClick('completed', row),
    },
    {
      key: 'total',
      label: 'Tổng cộng',
      type: 'link',
      width: '70px',
      onClick: (row: Task) => this.handleColumnClick('total', row),
    },
  ];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['orgCode'] && !changes['orgCode'].firstChange) {
      this.loadTaskInbox();
    }
  }

  loadTaskInbox() {
    this.isLoading = true;

    const params: TaskSearch = {
      page: this.pageIndex,
      size: this.pageSize,
      sort: [',desc'],
      filterDate: this.filterDate,
      orgCode: this.orgCode,
    };

    this.daService.getTaskSummary(params).subscribe({
      next: (data: any) => {
        this.tableData = data.content;
        this.totalElements = data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log('Error', err);
        this.isLoading = false;
      },
    });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchTerm = dataSearch.searchTerm ?? '';
    this.loadTaskInbox();
  }

  onSelected(value: string) {
    this.filterDate = value;
    this.loadTaskInbox();
  }

  handleColumnClick(columnKey: string, row: Task): void {
    switch (columnKey) {
      case 'assignee':
      case 'total':
        this.openModal(
          row.isAssigned ? { username: row.assigneeUsername } : { ruleCode: row.assigneeRuleCode },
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

      case 'completed':
        this.openModal({
          username: row.assigneeUsername,
          listBusinessStatus: ['COMPLETE'],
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
      filterDate: this.filterDate,
    };
    this.md.open(TodoTaskComponent, {
      data: mergedData,
      ...MODAL_SIZE.FULL_SCREEN,
    });
  }
}
