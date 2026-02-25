import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MonitorTaskResponse, TaskMonitorService } from 'data-access';
import { Action, ToastService } from '@mfe/service-common';
import { ColumnsTbbeConfig, SearchChangedEvent, TbbeConfig } from 'tb-be';
import { ReplaySubject, takeUntil } from 'rxjs';
import { AssignUserComponent } from './assign-user/assign-user.component';
import { MODAL_SIZE } from 'regex';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'lib-monitor-task',
  templateUrl: './monitor-task.component.html',
  styleUrls: ['./monitor-task.component.scss'],
})
export class MonitorTaskComponent implements OnInit, OnDestroy {
  readonly title = 'Giám sát tác vụ';
  readonly subtitle = 'Danh sách tác vụ';
  isLoading = false;
  formGroup: FormGroup;
  pageSize: number = 10;
  totalItems: number = 0;
  currentPage: number = 0;
  pageSizes = [5, 10, 25, 100];
  searchIterm: string = '';
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  dataTable: MonitorTaskResponse[] = [];
  selectedRow?: MonitorTaskResponse;

  tbConfig: TbbeConfig = {
    select: true,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: true
  };


  columns: ColumnsTbbeConfig[] = [
    { key: "taskId", label: "Mã tác vụ" },
    { key: "procInstId_", label: "ID quy trình" },
    { key: "processInstanceCode", label: "Mã phương án" },
    { key: "taskDefineName", label: "Tên tác vụ" },
    { key: "createdDate", label: "Thời gian tạo" },
    { key: "taskUpdateTime", label: "Thời gian hoàn thành" },
    { key: "assignTo", label: "Assign to" },
    { key: "businessStatusVi", label: "Trạng thái" },
  ];


  constructor(private fb: FormBuilder,
    private ts: ToastService,
    private taskMonitorService: TaskMonitorService,
    private md: MatDialog,
  ) {
  }


  onSearchAdvance() {
    this.searchIterm = '';
    let params = this.formGroup.getRawValue();
    if (params.createdDateEnd) {
      const date = new Date(params.createdDateEnd);
      date.setDate(date.getDate() + 1);
      params.createdDateEnd = date.toISOString().slice(0, 10);
    }
    if (params.taskUpdateTimeEnd) {
      const date = new Date(params.taskUpdateTimeEnd);
      date.setDate(date.getDate() + 1);
      params.taskUpdateTimeEnd = new Date().toISOString().slice(0, 10);
    }

    params = {
      ...params,
    }
    const pageRequest = {
      page: this.currentPage,
      size: this.pageSize,
      sort: 'id,desc'
    }
    this.taskMonitorService.searchAdvance(params, pageRequest)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          if (res.status === 200) {
            this.changeStatus(res.data.content);
            this.currentPage = res.data.number;
            this.pageSize = res.data.size;
            this.totalItems = res.data.totalElements;
          }
        },
        error: (err) => {
          this.ts.showError(
            err?.error?.message || 'Lỗi tải dữ liệu',
            'Errors'
          );
        },
      })
  }

  onRefresh() {
    this.formGroup.reset();
  }

  onResume() {

    if (this.selectedRow && this.selectedRow.businessStatus !== 'COMPLETE' && this.selectedRow.isSuspend) {
      this.taskMonitorService.resumeTask(this.selectedRow.taskId)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: (res) => {
            this.ts.showSuccess('Kích hoạt lại task thành công', 'Success');
          },
          error: (err) => {
            this.ts.showError(
              err?.error?.message || 'Lỗi khi kích hoạt lại task',
              'Errors'
            );
          }
        })
      if (this.selectedRow?.taskId) {
        this.taskMonitorService.changeIsSuspend(this.selectedRow.taskId, 0)
          .pipe(takeUntil(this.destroyed$))
          .subscribe();
      }
    }

  }

  onSuspend() {
    if (this.selectedRow && this.selectedRow.businessStatus !== 'COMPLETE' && !this.selectedRow.isSuspend) {
      this.taskMonitorService.suspendTask(this.selectedRow.taskId)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: (res) => {
            this.ts.showSuccess('Tạm dừng task thành công', 'Success');
          },
          error: (err) => {
            this.ts.showError(
              err?.error?.message || 'Lỗi khi tạm dừng task',
              'Errors'
            );
          }
        });
      if (this.selectedRow?.taskId) {
        this.taskMonitorService.changeIsSuspend(this.selectedRow.taskId, 1)
          .pipe(takeUntil(this.destroyed$))
          .subscribe();
      }
    }


  }

  onAssign() {
    if (this.selectedRow && (this.selectedRow.businessStatus === 'ACTIVE' || this.selectedRow.businessStatus === '')) {
      this.openModal(this.selectedRow);
    }
  }


  initForm() {
    this.formGroup = this.fb.group({
      taskId: [''],
      procInstId_: [''],
      processInstanceCode: [''],
      createdDateStart: [''],
      createdDateEnd: [''],
      taskUpdateTimeStart: [''],
      taskUpdateTimeEnd: [''],
      businessStatus: [''],
    });
  }

  ngOnInit(): void {
    this.initForm();
    this.getData();
  }

  getData() {
    if (this.searchIterm.length === 0) {
      this.onSearchAdvance();
    } else {
      this.onSearch();
    }

  }

  onSearch() {
    const param = {
      filter: this.searchIterm,
      page: this.currentPage,
      size: this.pageSize,
      sort: 'id,desc'
    }
    this.taskMonitorService.search(param)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          if (res.status === 200) {
            this.changeStatus(res.data.content);
            this.currentPage = res.data.number;
            this.pageSize = res.data.size;
            this.totalItems = res.data.totalElements;
          }
        },
        error: (err) => {
          this.ts.showError(
            err?.error?.message || 'Lỗi tải dữ liệu',
            'Errors'
          );
        },
      })
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.currentPage = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchIterm = dataSearch.searchTerm;
    this.getData();
  }

  ngOnDestroy(): void {
    this.destroyed$.next(false);
    this.destroyed$.complete();
  }

  openModal(selectedTask?: MonitorTaskResponse, action?: Action) {
    if (!selectedTask) return;
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.md.open(AssignUserComponent, {
      data: { selectedTask },
      width: sizeModal.width,
      height: sizeModal.height,
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.selectedRow = undefined;
          this.getData();
        }
      },
    });
  }

  onSelectedChange(event: MonitorTaskResponse[]) {
    if (event.length !== 0) {
      this.selectedRow = event[0];
    }
  }

  changeStatus(data: MonitorTaskResponse[]) {
    this.dataTable = data;
    this.dataTable = this.dataTable.map(item => {
      if (item.isSuspend) {
        item.businessStatusVi = 'Tạm dừng';
      } else {
        switch (item.businessStatus) {
          case 'COMPLETE':
            item.businessStatusVi = 'Hoàn thành';
            break;
          case 'ACTIVE':
            item.businessStatusVi = 'Đang thực hiện';
            break;
          case 'UNASSIGNED':
            item.businessStatusVi = 'Chờ thực hiện';
            break
          default:
            item.businessStatusVi = 'Chờ thực hiện';
        }
      }
      return item;
    });
  }



}
