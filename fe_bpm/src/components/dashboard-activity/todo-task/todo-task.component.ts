import { TodoTask, TodoTaskProps } from '@/interfaces/dashboard-activity.interface';
import { DashboardActivityService } from '@/services/dashboard-activity.service';
import { ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  TitleFlexComponent,
  TbFeComponent,
  ColumnsTbfeConfig,
  SearchChangedEvent,
  TbfeConfig,
  BtnComponent,
} from '@epas/core';

@Component({
  selector: 'lib-todo-task',
  imports: [TitleFlexComponent, TbFeComponent, BtnComponent],
  templateUrl: './todo-task.component.html',
  styleUrls: ['./todo-task.component.scss'],
})
export class TodoTaskComponent implements OnInit {
  title: string = 'Danh sách công việc';

  isLoading: boolean = false;
  dataTable: TodoTask[] = [];

  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  length: number = 0;
  paramsSearch!: TodoTaskProps;

  tbConfig: TbfeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: false,
    search: true,
    stt: true,
    emitOnSortChange: false,
    showHeader: true,
  };

  columns: ColumnsTbfeConfig[] = [
    { key: 'processInstanceCode', label: 'Mã công việc' },
    { key: 'processTypeName', label: 'Loại giao dịch' },
    { key: 'taskDefineName', label: 'Tên công việc' },
    {
      key: 'slaMaxDuration',
      label: 'Thời gian cam kết nghiệp vụ (phút)',
    },
    { key: 'acceptedDate', label: 'Thời gian tiếp nhận' },
    { key: 'slaTaskDeadline', label: 'Thời hạn' },
    { key: 'assignee', label: 'Người thực hiện' },
    { key: 'businessStatus', label: 'Trạng thái', width: '100px' },
  ];

  constructor(
    private readonly daService: DashboardActivityService,
    private readonly cdr: ChangeDetectorRef,
    private readonly dialogRef: MatDialogRef<TodoTaskComponent>,
    @Inject(MAT_DIALOG_DATA) public readonly props: TodoTaskProps,
  ) {
    if (props?.username) {
      this.paramsSearch = {
        ...this.paramsSearch,
        username: props.username,
      };
    }
    if (props?.ruleCode) {
      this.paramsSearch = {
        ...this.paramsSearch,
        ruleCode: props.ruleCode,
      };
    }
    if (props?.listBusinessStatus) {
      this.paramsSearch = {
        ...this.paramsSearch,
        listBusinessStatus: props.listBusinessStatus,
      };
    }
    if (props.orgCode !== undefined) {
      this.paramsSearch = {
        ...this.paramsSearch,
        orgCode: props.orgCode,
      };
    }
    if (props?.filterDate) {
      this.paramsSearch = {
        ...this.paramsSearch,
        filterDate: props.filterDate,
      };
    }
    if (props?.slaOverdueDays) {
      this.paramsSearch = {
        ...this.paramsSearch,
        slaOverdueDays: props.slaOverdueDays,
      };
    }
  }

  ngOnInit(): void {
    this.getTaskData();
  }

  getTaskData() {
    this.isLoading = true;
    this.daService.getListTask(this.paramsSearch).subscribe({
      next: (data: any) => {
        this.dataTable = data;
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
    this.getTaskData();
  }

  closeModal(ok: boolean) {
    this.dialogRef.close(ok);
  }
}
