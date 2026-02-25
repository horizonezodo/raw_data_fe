import {
  ChangeDetectorRef,
  Component,
  Input,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { filterOptionsDefault } from 'constants';
import { ColumnsTbbeConfig, SearchChangedEvent, TbbeConfig } from 'tb-be';
import {
  DashboardActivityService,
  Task,
  TaskSearch,
  TodoTaskProps,
} from 'data-access';
import { MatDialog } from '@angular/material/dialog';
import { MODAL_SIZE } from 'regex';
import { TodoTaskComponent } from '../todo-task/todo-task.component';

@Component({
  selector: 'lib-general-activities',
  templateUrl: './general-activities.component.html',
  styleUrls: ['./general-activities.component.scss'],
})
export class GeneralActivitiesComponent implements OnChanges {
  @Input() orgCode: string;

  constructor(
    private daService: DashboardActivityService,
    private md: MatDialog,
    private cdr: ChangeDetectorRef
  ) {}

  title = 'Hoạt động chung';
  options = filterOptionsDefault;
  tableData: Task[];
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
    this.searchTerm = dataSearch.searchTerm;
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
          row.isAssigned
            ? { username: row.assigneeUsername }
            : { ruleCode: row.assigneeRuleCode }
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
      ...(data || {}),
      orgCode: this.orgCode,
      filterDate: this.filterDate,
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
