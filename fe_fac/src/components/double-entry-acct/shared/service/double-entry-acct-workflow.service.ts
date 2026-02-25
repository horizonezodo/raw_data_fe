import { inject, Injectable } from '@angular/core';
import {
  ApprovalAction,
  BpmFormActionsService,
  UserTaskBaseService as CoreUserTaskBaseService,
  ProcessFileDto,
  TaskDecisionUIConfig,
} from '@epas/core';
import { PATH } from '@/constants/path.constant';
import { URL_FAC } from '@/constants/url.constant';
import { DoubleEntryAccountingService } from '@/services/double-entry-accounting.service';

export type CustomerTaskType = 'register' | 'adjust';
export { ApprovalAction } from '@epas/core';

/**
 * CustomerWorkflowService: Quản lý luồng xử lý và phê duyệt (Task Decision).
 * Chịu trách nhiệm:
 * 1. Cấu hình đường dẫn và URL cho User Task.
 * 2. Phê duyệt (Approve) hoặc Từ chối (Reject) trực tiếp qua service.
 * 3. Xử lý các quyết định thông qua Dialog (Hủy, Chuyển tiếp...).
 */
@Injectable()
export class DoubleEntryAcctWorkflowService {
  private readonly bpmActions = inject(BpmFormActionsService);
  private readonly coreUserTaskBaseService = inject(CoreUserTaskBaseService);
  private readonly doubleEntryAcctService = inject(DoubleEntryAccountingService);

  private isConfigured = false;

  private ensureConfigured(): void {
    if (!this.isConfigured) {
      this.coreUserTaskBaseService.configure({
        path: PATH.USER_TASK.SUBMIT_DECISION,
        url: URL_FAC,
      });
      this.isConfigured = true;
    }
  }

  // ============================================================================
  // 1. QUYẾT ĐỊNH NHANH (SIMPLE TASK DECISION - Không mở Dialog)
  // ============================================================================

  /**
   * Phê duyệt hồ sơ
   */
  approve(
    taskId: string,
    businessData: any,
    existingProcessFiles:ProcessFileDto[],
    onSuccess?: () => void,
  ): void {
    const service = this.doubleEntryAcctService;

    this.bpmActions.executeTaskDecision({
      businessData,
      taskId,
      taskStatus: 'APPROVE',
      existingProcessFiles,
      service,
      onSuccess,
    });
  }

  /**
   * Từ chối hồ sơ
   */
  reject(
    taskId: string,
    businessData: any,
    existingProcessFiles:ProcessFileDto[],
    onSuccess?: () => void,
  ): void {
    const service = this.doubleEntryAcctService;

    this.bpmActions.executeTaskDecision({
      businessData,
      taskId,
      taskStatus: 'REJECT',
      existingProcessFiles,
      service,
      onSuccess,
    });
  }

  // ============================================================================
  // 2. QUYẾT ĐỊNH QUA DIALOG (ADVANCED TASK DECISION - Có mở Dialog nhập lý do)
  // ============================================================================

  /**
   * Gửi quyết định phê duyệt kèm theo Dialog xác nhận và nhập lý do
   */
  submitTaskDecisionWithDialog<T extends { task?: any }>(
    approvalAction: ApprovalAction | string,
    dtoBuilderOrTaskId: (() => T) | string,
    onSuccessOrCustomerName?: (() => void) | string,
    customConfigOrProcessInstanceCode?: Partial<TaskDecisionUIConfig> | string,
    customSubmitOrOnSuccess?: ((dto: T, comment: string) => any) | (() => void),
    lastParamConfigOrCustomConfig?: Partial<TaskDecisionUIConfig>,
  ): void {
    // Check if this is the old signature (for backward compatibility)
    if (typeof dtoBuilderOrTaskId === 'string') {
      this.ensureConfigured();
      const taskId = dtoBuilderOrTaskId;
      const customerName = onSuccessOrCustomerName as string;
      const processInstanceCode = customConfigOrProcessInstanceCode as string | undefined;
      const onSuccess = customSubmitOrOnSuccess as (() => void) | undefined;
      const customConfig = lastParamConfigOrCustomConfig;

      (this.coreUserTaskBaseService.submitTaskDecisionWithDialog as any)(
        approvalAction as ApprovalAction,
        () => ({
          task: { taskId },
          customerName,
          processInstanceCode,
        }),
        onSuccess,
        customConfig,
      );
    } else {
      const dtoBuilder = dtoBuilderOrTaskId;
      const onSuccess = onSuccessOrCustomerName as (() => void) | undefined;
      const customConfig = customConfigOrProcessInstanceCode as
        | Partial<TaskDecisionUIConfig>
        | undefined;
      const customSubmit = customSubmitOrOnSuccess as
        | ((dto: T, comment: string) => any)
        | undefined;

      (this.coreUserTaskBaseService.submitTaskDecisionWithDialog as any)(
        dtoBuilder,
        onSuccess,
        customConfig,
        customSubmit,
      );
    }
  }
}
