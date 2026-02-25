import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { switchMap, catchError, of } from 'rxjs';

import { BtnComponent, ConfirmDialogComponent, ConfirmDialogData, MODAL_SIZE } from '@epas/core';
import { TransactionService } from '@/services/transaction.service';
import { TransactionDto } from '@/interfaces/transaction.interface';

export type BatchItemStatus = 'PENDING' | 'PROCESSING' | 'SUCCESS' | 'CLAIM_REJECTED' | 'ERROR';

export interface BatchTaskItem {
  task: TransactionDto & { pathComplete?: string; listFormAction?: string[]; acceptedBy?: string };
  status: BatchItemStatus;
  errorMessage?: string;
}

export interface BatchApproveDialogData {
  tasks: BatchTaskItem['task'][];
}

@Component({
  selector: 'app-batch-approve-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatIconModule, MatProgressBarModule, BtnComponent],
  templateUrl: './batch-approve-dialog.component.html',
  styleUrls: ['./batch-approve-dialog.component.scss'],
})
export class BatchApproveDialogComponent implements OnInit {
  private readonly dialogRef = inject(MatDialogRef<BatchApproveDialogComponent>);
  private readonly dialog = inject(MatDialog);
  private readonly data: BatchApproveDialogData = inject(MAT_DIALOG_DATA);
  private readonly transactionService = inject(TransactionService);

  items: BatchTaskItem[] = [];
  comment = '';
  isProcessing = false;

  private readonly MAX_CONCURRENT = 3;
  private activeCount = 0;

  get totalCount(): number {
    return this.items.length;
  }

  get successCount(): number {
    return this.items.filter((i) => i.status === 'SUCCESS').length;
  }

  get failCount(): number {
    return this.items.filter((i) => i.status === 'CLAIM_REJECTED' || i.status === 'ERROR').length;
  }

  get completedCount(): number {
    return this.successCount + this.failCount;
  }

  get pendingCount(): number {
    return this.items.filter((i) => i.status === 'PENDING').length;
  }

  get processingCount(): number {
    return this.items.filter((i) => i.status === 'PROCESSING').length;
  }

  get progressPercent(): number {
    return this.totalCount > 0 ? Math.round((this.completedCount / this.totalCount) * 100) : 0;
  }

  get allDone(): boolean {
    return this.completedCount === this.totalCount;
  }

  ngOnInit(): void {
    this.items = this.data.tasks.map((task) => ({
      task,
      status: 'PENDING' as BatchItemStatus,
    }));
  }

  onConfirm(): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Xác nhận Phê duyệt',
        message: 'Bạn có chắc chắn muốn phê duyệt?',
        textarea: {
          label: 'Ý kiến',
          placeholder: 'Nhập nội dung bổ sung (nếu có)',
          required: false,
        },
      } as ConfirmDialogData,
      ...MODAL_SIZE.MEDIUM,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.confirmed) {
        this.comment = result.textareaValue || '';
        this.startProcessing();
      }
    });
  }

  private startProcessing(): void {
    this.isProcessing = true;
    this.processQueue();
  }

  private processQueue(): void {
    while (this.activeCount < this.MAX_CONCURRENT) {
      const nextItem = this.items.find((i) => i.status === 'PENDING');
      if (!nextItem) {
        if (this.activeCount === 0) {
          this.isProcessing = false;
        }
        return;
      }
      this.processItem(nextItem);
    }
  }

  private processItem(item: BatchTaskItem): void {
    const taskId = item.task.taskId;
    const pathComplete = item.task.pathComplete;

    if (!taskId || !pathComplete) {
      item.status = 'ERROR';
      item.errorMessage = 'Dữ liệu tác vụ không hợp lệ (thiếu ID hoặc đường dẫn)';
      return;
    }

    item.status = 'PROCESSING';
    this.activeCount++;

    const comment = this.comment;
    const body = {
      businessData: null,
      bpmData: {
        taskId: taskId,
        taskStatus: 'APPROVE',
        taskComment: comment,
        processInstanceCode: item.task.processInstanceCode,
        taskAudits: [],
        existingProcessFiles: [],
      },
    };

    // Always claim first then submit
    const task$ = this.transactionService
      .claimTask(taskId)
      .pipe(switchMap(() => this.transactionService.submitTask(pathComplete, body)));

    task$
      .pipe(
        catchError((err) => {
          console.log('Error catch:', err);
          // Lấy message từ body của custom response (err.error.message)
          const msg = err?.error?.message || err?.error?.data || err?.message || 'Có lỗi xảy ra';
          return of({ status: err?.status || 500, message: msg, data: null });
        }),
      )
      .subscribe({
        next: (result: any) => {
          console.log('result', result);
          if (result?.status === 200) {
            item.status = 'SUCCESS';
          } else if (result?.status === 400) {
            item.status = 'CLAIM_REJECTED';
            item.errorMessage = result?.message;
          } else {
            item.status = 'ERROR';
            item.errorMessage = result?.message;
          }
          this.activeCount--;
          this.processQueue();
        },
        error: () => {
          item.status = 'ERROR';
          item.errorMessage = 'Lỗi không xác định';
          this.activeCount--;
          this.processQueue();
        },
      });
  }

  close(): void {
    this.dialogRef.close({ hasChanges: this.successCount > 0 });
  }

  getStatusIcon(status: BatchItemStatus): string {
    switch (status) {
      case 'PENDING':
        return 'hourglass_empty';
      case 'PROCESSING':
        return 'sync';
      case 'SUCCESS':
        return 'check_circle';
      case 'CLAIM_REJECTED':
        return 'person_off';
      case 'ERROR':
        return 'error';
    }
  }

  getStatusLabel(status: BatchItemStatus): string {
    switch (status) {
      case 'PENDING':
        return 'Chờ xử lý';
      case 'PROCESSING':
        return 'Đang xử lý';
      case 'SUCCESS':
        return 'Thành công';
      case 'CLAIM_REJECTED':
        return 'Bị từ chối claim';
      case 'ERROR':
        return 'Lỗi';
    }
  }
}
