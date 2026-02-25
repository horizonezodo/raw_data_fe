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
import { SortablePageRequest, TaskAssign } from '@/interfaces/dashboard-activity.interface';
import { filterOptionsDefault } from '@/constants/filter-option-default.constant';
import {
  ColumnsTbbeConfig,
  MODAL_SIZE,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  TitleFilterDateComponent,
} from '@epas/core';
import { DashboardActivityService } from '@/services/dashboard-activity.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'lib-task-assignment',
  imports: [CommonModule, TitleFilterDateComponent, TbBeComponent],
  templateUrl: './task-assignment.component.html',
})
export class TaskAssignmentComponent implements OnInit, OnChanges {
  @Input() orgCode!: string;
  title: string = 'Công việc được giao';
  options = filterOptionsDefault;
  tableData: TaskAssign[] = [];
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
    { key: 'processInstanceCode', label: 'Mã giao dịch', width: '100px' },
    { key: 'taskDefineName', label: 'Nội dung', width: '100px' },
    { key: 'acceptedBy', label: 'Người được giao', width: '100px' },
  ];

  private readonly daService = inject(DashboardActivityService);
  private readonly md = inject(MatDialog);
  private readonly cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.loadTaskAssigned();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['orgCode'] && !changes['orgCode'].firstChange) {
      this.loadTaskAssigned();
    }
  }

  loadTaskAssigned() {
    this.isLoading = true;

    const params: SortablePageRequest = {
      page: this.pageIndex,
      size: this.pageSize,
      sort: [',desc'],
    };

    this.daService.getTaskAssigned(this.orgCode, params).subscribe({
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
    this.loadTaskAssigned();
  }

  onView(row: TaskAssign) {
    this.openModal();
  }

  openModal(): void {
     this.md.open(TodoTaskComponent, {
      data: {
        orgCode: this.orgCode,
        listBusinessStatus: ['ACTIVE', 'UNASSIGNED'],
      },
      ...MODAL_SIZE.FULL_SCREEN,
    });
  }
}
