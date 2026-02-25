import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { ToastService } from '@mfe/service-common';
import { InfUserDto, MonitorTaskResponse, TaskMonitorService } from 'data-access';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ReplaySubject, takeUntil } from 'rxjs';

@Component({
  selector: 'lib-assign-user',
  templateUrl: './assign-user.component.html',
  styleUrls: ['./assign-user.component.scss'],
})
export class AssignUserComponent implements OnInit, OnDestroy {
  title: string = 'Gán user thực hiện tác vụ ';
  userInfos: InfUserDto[] = [];
  isMoveRight = false;
  isMoveLeft = false;
  userInfoRight: InfUserDto[] = [];
  userInfoLeft: InfUserDto[] = [];
  isAssign = false;
  selectedTask: MonitorTaskResponse;
  private destroyed$ = new ReplaySubject<false>(1);

  constructor(
              private ts: ToastService,
              private taskMonitorService: TaskMonitorService,
              public dialogRef: MatDialogRef<AssignUserComponent>,
              @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.selectedTask = data.selectedTask;
  }

  ngOnInit(): void {
    this.getUsers();
  }

  ngOnDestroy(): void {
    this.destroyed$.next(false);
    this.destroyed$.complete();
  }

  getUsers(): void {
    if(this.selectedTask?.ruleCode) {
    this.taskMonitorService.getUsers(this.selectedTask.ruleCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          if (res.status === 200) {
            this.userInfos = res.data.map(item => {
              return {
                ...item,
                lastName: item.lastName + ' ' +  item.firstName
              };
            });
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
  }

  onSave() {
    this.isAssign = !this.isAssign;
  }

  closeModal(): void {
    this.dialogRef.close(true);
  }

  onMoveRight() {
    this.isMoveRight = !this.isMoveRight;
  }

  onMoveLeft() {
    this.isMoveLeft = !this.isMoveLeft;
  }

  handleMoveRight(event: any) {
    this.userInfoRight = event;
  }

  handleMoveLeft(event: any) {
    setTimeout(() => {
      this.userInfoLeft = event;
    },0)
  }

  handleAssignTask(event: InfUserDto[]) {
    if(event && event.length > 0) {
        this.taskMonitorService.assignToUser(this.selectedTask.taskId, event[0].id)
          .pipe(takeUntil(this.destroyed$))
          .subscribe({
            next: (res) => {
              this.ts.showSuccess('Gán user thực hiện task thành công', 'Success');
              this.closeModal();
            },
            error: (err) => {
              this.ts.showError('Lỗi khi thực hiện gán user thực hiện task ' + event[0].username, 'Error')
              this.closeModal();
            }
          })

    }

  }


}
