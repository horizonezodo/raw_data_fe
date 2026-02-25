import { inject, Injectable } from '@angular/core';
import {
  ApprovalAction,
  UserTaskBaseService as CoreUserTaskBaseService,
  TaskDecisionUIConfig,
  BpmFormActionsService,
} from '@epas/core';
import { PATH } from '@/constants/path.constant';
import { URL_BPM } from '@/constants/url.constant';

// Re-export ApprovalAction để dùng trong component
export { ApprovalAction } from '@epas/core';

// Interface cho DTO trong BPM (có thể khác với CRM)
export interface BusTaskDecisionDTO {
  task: {
    taskId?: string;
    processInstanceCode?: string;
    approvalAction?: string;
    taskComment?: string;
  };
  [key: string]: any; // Cho phép thêm các field khác
}

@Injectable({
  providedIn: 'root',
})
export class UserTaskBaseService {
  private readonly coreUserTaskBaseService = inject(CoreUserTaskBaseService);
  private readonly bpmFormActionsService = inject(BpmFormActionsService);

  constructor() {
    // Cấu hình service với path và url (approval action config đã có sẵn trong core)
    this.coreUserTaskBaseService.configure({
      path: PATH.USER_TASK.SUBMIT_DECISION,
      url: URL_BPM,
    });
  }

  /**
   * Xử lý toàn bộ UI workflow cho task decision: mở dialog -> submit -> show toast
   * @param approvalAction - Action cần thực hiện (APPROVE, REJECT, CANCEL, SEND_APPROVE)
   * @param dtoBuilder - Function để build phần còn lại của BusTaskDecisionDTO (không cần set task.approvalAction và task.taskComment, sẽ tự động set)
   * @param onSuccess - Callback khi thành công (thường để reload data hoặc close dialog)
   * @param customConfig - Cấu hình tùy chỉnh (optional, sẽ override config mặc định)
   */
  submitTaskDecisionWithDialog(
    approvalAction: ApprovalAction,
    dtoBuilder: () => Omit<BusTaskDecisionDTO, 'task'> & {
      task?: Omit<BusTaskDecisionDTO['task'], 'approvalAction' | 'taskComment'>;
    },
    onSuccess?: () => void,
    customConfig?: Partial<TaskDecisionUIConfig>,
    customService?: any,
  ): void {
    if (customService) {
      const dto = dtoBuilder();
      this.bpmFormActionsService.executeTaskDecision({
        service: customService,
        taskId: dto.task?.taskId || '',
        taskStatus: approvalAction,
        businessData: dto['businessData'] || null,
        processInstanceCode: dto.task?.processInstanceCode || dto['processInstanceCode'],
        uiConfig: customConfig,
        onSuccess,
      });
    } else {
      this.coreUserTaskBaseService.submitTaskDecisionWithDialog(
        approvalAction,
        dtoBuilder,
        onSuccess,
        customConfig,
      );
    }
  }
}
