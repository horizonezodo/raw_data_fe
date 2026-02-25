import { inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { map } from 'rxjs';

import { ConfirmDialogComponent } from '../components/confirm-dialog/confirm-dialog.component';
import { HttpClientService } from './http-client.service';
import { ToastService } from './toast.service';
import { HttpOptions } from '../interfaces/http.interface';
import { ResponseData } from '../interfaces/response-base.interface';
import { MODAL_SIZE } from '../interfaces/modal-size.interface';
import { TaskDecisionConfig, TaskDecisionUIConfig } from '../interfaces/task-decision.interface';
import { ApprovalAction } from '../enums/approval-action.enum';

const APPROVAL_ACTION_CONFIG: Record<ApprovalAction, TaskDecisionUIConfig> = {
  [ApprovalAction.APPROVE]: {
    title: 'Xác nhận phê duyệt',
    message: 'Bạn có chắc chắn muốn phê duyệt, nhập nội dung bổ sung (nếu có)?',
    icon: 'thumb_up',
    successMessage: 'Phê duyệt task thành công',
  },
  [ApprovalAction.REJECT]: {
    title: 'Xác nhận từ chối',
    message: 'Bạn có chắc chắn muốn từ chối, nhập nội dung bổ sung (nếu có)?',
    icon: 'thumb_down',
    successMessage: 'Từ chối task thành công',
  },
  [ApprovalAction.CANCEL]: {
    title: 'Xác nhận hủy',
    message: 'Bạn có chắc chắn muốn hủy, nhập nội dung bổ sung (nếu có)?',
    icon: 'cancel',
    successMessage: 'Hủy task thành công',
  },
  [ApprovalAction.SEND_APPROVE]: {
    title: 'Xác nhận gửi duyệt',
    message: 'Bạn có chắc chắn muốn gửi duyệt, nhập nội dung bổ sung (nếu có)?',
    icon: 'send',
    successMessage: 'Gửi duyệt task thành công',
  },
};

@Injectable({
  providedIn: 'root',
})
export class UserTaskBaseService {
  private readonly httpClient = inject(HttpClientService);
  private readonly matDialog = inject(MatDialog);
  private readonly toastService = inject(ToastService);
  private config?: TaskDecisionConfig;

  /**
   * Cấu hình service với path và url (approval action config đã có sẵn trong core)
   * @param config - Cấu hình cho service (chỉ cần path và url, approvalActionConfig sẽ dùng mặc định từ core)
   */
  configure(config: { path: string; url: string; approvalActionConfig?: Record<string, TaskDecisionUIConfig> }): void {
    this.config = {
      ...config,
      approvalActionConfig: config.approvalActionConfig || APPROVAL_ACTION_CONFIG,
    };
  }

  /**
   * Xử lý toàn bộ UI workflow cho task decision: mở dialog -> submit -> show toast
   * @param approvalAction - Action cần thực hiện (string value)
   * @param dtoBuilder - Function để build DTO (không cần set task.approvalAction và task.taskComment, sẽ tự động set)
   * @param onSuccess - Callback khi thành công (thường để close dialog)
   * @param customConfig - Cấu hình tùy chỉnh (optional, sẽ override config mặc định)
   */
  submitTaskDecisionWithDialog<T extends { task?: any }>(
    approvalAction: string,
    dtoBuilder: () => T,
    onSuccess?: () => void,
    customConfig?: Partial<TaskDecisionUIConfig>,
  ): void {
    if (!this.config) {
      console.error('CoreUserTaskBaseService chưa được cấu hình. Gọi configure() trước khi sử dụng.');
      return;
    }

    const defaultConfig = this.config.approvalActionConfig[approvalAction];
    if (!defaultConfig) {
      console.error(`Không tìm thấy config cho approvalAction: ${approvalAction}`);
      return;
    }

    const config: TaskDecisionUIConfig = {
      ...defaultConfig,
      ...customConfig,
    };

    const dialogRef = this.matDialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.SMALL,
      data: {
        title: config.title,
        message: config.message,
        textarea: {
          placeholder: config.textareaPlaceholder || 'Nhập nội dung bổ sung (nếu có)',
          rows: 3,
        },
        confirmText: 'Đồng ý',
        confirmButton: {
          customType: 'add',
          icon: config.icon,
        },
        cancelText: 'Quay lại',
        cancelButton: {
          customType: 'back',
        },
      },
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res?.confirmed) {
          const taskComment = res.textareaValue || '';
          const partialDto = dtoBuilder();
          const dto = {
            ...partialDto,
            task: {
              ...partialDto.task,
              approvalAction: approvalAction,
              taskComment: taskComment,
            },
          };

          this.submitDecision(dto).subscribe({
            next: () => {
              this.toastService.showSuccess(config.successMessage, 'Thành công');
              if (onSuccess) {
                onSuccess();
              }
            },
          });
        }
      },
    });
  }

  /**
   * Submit decision (internal method, chỉ được gọi từ submitTaskDecisionWithDialog)
   */
  private submitDecision(dto: any) {
    if (!this.config) {
      throw new Error('CoreUserTaskBaseService chưa được cấu hình');
    }

    const options: HttpOptions = {
      path: this.config.path,
      url: this.config.url,
      body: dto,
    };
    return this.httpClient.post<ResponseData<void>>(options).pipe(
      map((response: ResponseData<void>) => {
        return response;
      }),
    );
  }
}

