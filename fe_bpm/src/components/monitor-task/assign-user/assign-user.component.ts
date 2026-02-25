import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ReplaySubject, takeUntil } from 'rxjs';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ListUserComponent } from '../list-user/list-user.component';
import { UserBelongRoleComponent } from '../user-belong-role/user-belong-role.component';
import { BtnComponent, TitleFlexComponent, ToastService } from '@epas/core';
import { InfUserDto, MonitorTaskResponse } from '@/interfaces/monitor-task.interface';
import { TaskMonitorService } from '@/services/task-monitor.service';

@Component({
  selector: 'app-assign-user',
  templateUrl: './assign-user.component.html',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule,
    MatIconModule,
    FormsModule,
    MatButtonModule,
    TitleFlexComponent,
    BtnComponent,
    MatExpansionModule,
    RouterModule,
    ListUserComponent,
    UserBelongRoleComponent,
  ],
})
export class AssignUserComponent implements OnInit, OnDestroy {
  title = 'Gán user thực hiện tác vụ ';
  userInfos: InfUserDto[] = [];
  isMoveRight = false;
  isMoveLeft = false;
  userInfoRight: InfUserDto[] = [];
  userInfoLeft: InfUserDto[] = [];
  isAssign = false;
  selectedTask: MonitorTaskResponse;
  private readonly destroyed$ = new ReplaySubject<false>(1);

  private readonly ts = inject(ToastService);
  private readonly taskMonitorService = inject(TaskMonitorService);
  private readonly dialogRef = inject(MatDialogRef<AssignUserComponent>);
  private readonly data = inject(MAT_DIALOG_DATA);

  constructor() {
    this.selectedTask = this.data.selectedTask;
  }

  ngOnInit(): void {
    this.getUsers();
  }

  ngOnDestroy(): void {
    this.destroyed$.next(false);
    this.destroyed$.complete();
  }

  getUsers(): void {
    if (this.selectedTask?.ruleCode) {
      this.taskMonitorService
        .getUsers(this.selectedTask.ruleCode)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: (res: any) => {
            if (res.status === 200) {
              this.userInfos = res.data.map((item: any) => {
                return {
                  ...item,
                  lastName: item.lastName + ' ' + item.firstName,
                };
              });
            }
          },
          error: () => {
            this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          },
        });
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
    }, 0);
  }

  handleAssignTask(event: InfUserDto[]) {
    if (event && event.length > 0) {
      this.taskMonitorService
        .assignToUser(this.selectedTask.taskId, event[0].id)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: (res: any) => {
            this.ts.showSuccess('Gán user thực hiện task thành công', 'Thành công');
            this.closeModal();
          },
          error: () => {
            this.ts.showError(
              'Lỗi khi thực hiện gán user thực hiện task ' + event[0].username,
              'Lỗi',
            );
            this.closeModal();
          },
        });
    }
  }
}
