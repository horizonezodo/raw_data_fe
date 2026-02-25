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
import { DashboardActivityService, TaskAssign, TaskSearch } from 'data-access';
import { PageableRequest } from '@mfe/service-common';
import { MatDialog } from '@angular/material/dialog';
import { TodoTaskComponent } from '../todo-task/todo-task.component';
import { MODAL_SIZE } from 'regex';

@Component({
  selector: 'lib-task-assignment',
  templateUrl: './task-assignment.component.html',
  styleUrls: ['./task-assignment.component.scss'],
})
export class TaskAssignmentComponent implements OnInit, OnChanges {
  @Input() orgCode: string;
  title: string = 'Công việc được giao';
  options = filterOptionsDefault;
  tableData: TaskAssign[];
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

  constructor(
    private daService: DashboardActivityService,
    private md: MatDialog,
    private cdr: ChangeDetectorRef
  ) {}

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

    const params: PageableRequest = {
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
    this.searchTerm = dataSearch.searchTerm;
    this.loadTaskAssigned();
  }

  onView(row: TaskAssign) {
    this.openModal();
  }

  openModal(): void {
    const dialogRef = this.md.open(TodoTaskComponent, {
      data: {
        orgCode: this.orgCode,
        listBusinessStatus: ['ACTIVE', 'UNASSIGNED'],
      },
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
