import { URL_LOAN } from './../constants/url.constants';
import { PATH } from '@/constants/path.constants';
import { BusTaskDecisionDTO } from '@/interfaces/user-task.interface';
import { inject, Injectable } from '@angular/core';
import {
  ApprovalAction,
  UserTaskBaseService as CoreUserTaskBaseService,
  TaskDecisionUIConfig,
} from '@epas/core';

// Re-export ApprovalAction để dùng trong component
export { ApprovalAction } from '@epas/core';

@Injectable({
  providedIn: 'root',
})
export class UserTaskBaseService {
  private readonly coreUserTaskBaseService = inject(CoreUserTaskBaseService);

  constructor() {
    // Cấu hình service với path và url (approval action config đã có sẵn trong core)
    this.coreUserTaskBaseService.configure({
      path: PATH.USER_TASK.SUBMIT_DECISION,
      url: URL_LOAN,
    });
  }

  /**
   * Xử lý toàn bộ UI workflow cho task decision: mở dialog -> submit -> show toast
   * @param approvalAction - Action cần thực hiện (APPROVE, REJECT, CANCEL, SEND_APPROVE)
   * @param dtoBuilder - Function để build phần còn lại của BusTaskDecisionDTO (không cần set task.approvalAction và task.taskComment, sẽ tự động set)
   * @param onSuccess - Callback khi thành công (thường để close dialog)
   * @param customConfig - Cấu hình tùy chỉnh (optional, sẽ override config mặc định)
   */
  submitTaskDecisionWithDialog(
    approvalAction: ApprovalAction,
    dtoBuilder: () => Omit<BusTaskDecisionDTO, 'task'> & { task?: Omit<BusTaskDecisionDTO['task'], 'approvalAction' | 'taskComment'> },
    onSuccess?: () => void,
    customConfig?: Partial<TaskDecisionUIConfig>,
  ): void {
    this.coreUserTaskBaseService.submitTaskDecisionWithDialog(
      approvalAction,
      dtoBuilder,
      onSuccess,
      customConfig,
    );
  }
}
