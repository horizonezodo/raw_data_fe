import { Injectable, inject } from "@angular/core";
import { Router } from "@angular/router";
import { MatDialog } from "@angular/material/dialog";
import { Observable } from "rxjs";
import { ToastService } from "../services/toast.service";
import { ConfirmDialogComponent } from "../components/confirm-dialog/confirm-dialog.component";
import { PopupTaskSuccess } from "../components/popup-task-success/popup-task-success";
import { MODAL_SIZE } from "../interfaces/modal-size.interface";
import {
  ProcessFileDto,
  ComCfgProcessFileDto,
} from "../interfaces/task-process-file.interface";
import { AuditDto } from "../interfaces/task-audit.interface";
import {
  StartRequest,
  SubmitTaskRequest,
  DraftTaskBpmRequest,
  StartResponse,
} from "../interfaces/bpm.interface";
import { ResponseData } from "../interfaces/response-base.interface";

/**
 * Service to handle common BPM form actions
 * Provides reusable methods for save, submit, draft operations
 */
@Injectable()
export class BpmFormActionsService {
  private readonly dialog = inject(MatDialog);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  /**
   * Save/Start process (for INIT flow)
   * Shows confirmation dialog, then calls service.startProcess()
   */
  saveProcess<T>(config: {
    businessData: T;
    taskProcessFiles: ProcessFileDto[];
    existingProcessFiles?: ProcessFileDto[];
    service: {
      startProcess(
        request: StartRequest<T>,
        files: ProcessFileDto[],
      ): Observable<ResponseData<StartResponse>>;
    };
    redirectPath?: string;
    audits?: AuditDto[];
    processFilesTemplate?: ComCfgProcessFileDto[];
    processDefinitionKey?: string;
    onSuccess?: (response: ResponseData<StartResponse>) => void;
  }): void {
    if (
      config.processFilesTemplate &&
      !this.validateRequiredFiles(
        config.taskProcessFiles,
        config.processFilesTemplate,
      )
    ) {
      return;
    }

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.SMALL,
      data: {
        title: "Xác nhận hoàn thành",
        message:
          "Bạn có chắc chắn muốn hoàn thành, nhập nội dung bổ sung (nếu có)?",
        textarea: {
          placeholder: "Nhập nội dung bổ sung (nếu có)",
          rows: 3,
        },
        confirmText: "Ok",
        confirmButton: {
          customType: "add",
          icon: "thumb_up",
        },
        cancelText: "Quay lại",
        cancelButton: {
          customType: "back",
        },
      },
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res?.confirmed) {
          const requestDto: StartRequest<T> = {
            businessData: config.businessData,
            bpmData: {
              processDefinitionKey: config.processDefinitionKey || "",
              taskComment: res.textareaValue || "",
              taskAudits: config.audits || [],
              existingProcessFiles: config.existingProcessFiles || [],
            },
          };

          config.service
            .startProcess(requestDto, config.taskProcessFiles)
            .subscribe({
              next: (response) => {
                if (config.onSuccess) {
                  config.onSuccess(response);
                } else if (response?.status === 200 && response.data) {
                  this.openSuccessPopup(
                    response.data,
                    config.redirectPath || "/bpm/transaction-inbox",
                  );
                }
              },
              error: (error) => {
                this.toast.showError(error?.message || "Có lỗi xảy ra");
              },
            });
        }
      },
    });
  }

  /**
   * Submit edit task (for EDIT flow)
   * Shows confirmation dialog, then calls service.submitEditTask()
   */
  submitEditTask<T>(config: {
    businessData: T;
    taskId: string;
    processInstanceCode?: string;
    taskProcessFiles: ProcessFileDto[];
    existingProcessFiles?: ProcessFileDto[];
    service: {
      submitEditTask(
        request: SubmitTaskRequest<T>,
        taskId: string,
        files: ProcessFileDto[],
      ): Observable<ResponseData<void>>;
    };
    redirectPath?: string;
    audits?: AuditDto[];
    processFilesTemplate?: ComCfgProcessFileDto[];
    taskStatus?: string; // Allow custom taskStatus, default is 'SEND_APPROVE'
  }): void {
    if (
      config.processFilesTemplate &&
      !this.validateRequiredFiles(
        config.taskProcessFiles,
        config.processFilesTemplate,
      )
    ) {
      return;
    }

    // Skip confirmation dialog if taskStatus is DRAFT
    if (config.taskStatus === "DRAFT") {
      this.executeSubmitEditTask(config, ""); // Pass empty comment for draft
      return;
    }

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.SMALL,
      data: {
        title: "Xác nhận hoàn thành",
        message:
          "Bạn có chắc chắn muốn hoàn thành, nhập nội dung bổ sung (nếu có)?",
        textarea: {
          placeholder: "Nhập nội dung bổ sung (nếu có)",
          rows: 3,
        },
        confirmText: "Đồng ý",
        confirmButton: {
          customType: "add",
          icon: "thumb_up",
        },
        cancelText: "Quay lại",
        cancelButton: {
          customType: "back",
        },
      },
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res?.confirmed) {
          this.executeSubmitEditTask(config, res.textareaValue || "");
        }
      },
    });
  }

  /**
   * Internal helper to execute the task submission logic
   */
  private executeSubmitEditTask<T>(
    config: {
      businessData: T;
      taskId: string;
      processInstanceCode?: string;
      taskProcessFiles: ProcessFileDto[];
      existingProcessFiles?: ProcessFileDto[];
      service: {
        submitEditTask(
          request: SubmitTaskRequest<T>,
          taskId: string,
          files: ProcessFileDto[],
        ): Observable<ResponseData<void>>;
      };
      redirectPath?: string;
      audits?: AuditDto[];
      taskStatus?: string;
    },
    comment: string,
  ): void {
    const requestDto: SubmitTaskRequest<T> = {
      businessData: config.businessData,
      bpmData: {
        taskId: config.taskId,
        taskStatus: config.taskStatus || "SEND_APPROVE",
        taskComment: comment,
        processInstanceCode: config.processInstanceCode || "",
        taskAudits: config.audits || [],
        existingProcessFiles: config.existingProcessFiles || [],
      },
    };

    // Filter only new files (with file object) to upload
    const newFiles = config.taskProcessFiles.filter((taskFile) =>
      taskFile.files?.some((file) => (file as any).file instanceof File),
    );

    config.service
      .submitEditTask(requestDto, config.taskId, newFiles)
      .subscribe({
        next: () => {
          this.toast.showSuccess("Hoàn thành xử lý thành công", "Thành công");
          this.router.navigate([
            config.redirectPath || "/bpm/transaction-inbox",
          ]);
        },
        error: (error) => {
          this.toast.showError(error?.message || "Có lỗi xảy ra");
        },
      });
  }

  /**
   * Save draft
   * Shows confirmation dialog, then calls service.saveDraft()
   */
  saveDraft<T>(config: {
    businessData: T;
    taskId?: string; // Optional for Init mode draft
    processInstanceCode?: string;
    taskProcessFiles: ProcessFileDto[];
    existingProcessFiles?: ProcessFileDto[];
    service: {
      saveDraft(
        request: DraftTaskBpmRequest<T>,
        taskId: string,
        files: ProcessFileDto[],
      ): Observable<ResponseData<void>>;
    };
    redirectPath?: string;
    originalBusinessData?: T;
  }): void {
    let businessData = config.businessData;

    // Merge with original business data to preserve unchanged fields
    if (config.originalBusinessData) {
      businessData = {
        ...config.originalBusinessData,
        ...config.businessData,
      } as T;
    }

    const requestDto: DraftTaskBpmRequest<T> = {
      businessData: businessData,
      bpmData: {
        taskId: config.taskId || "",
        processInstanceCode: config.processInstanceCode || "",
        existingProcessFiles: config.existingProcessFiles || [],
        taskAudits: [],
      },
    };

    config.service
      .saveDraft(requestDto, config.taskId || "", config.taskProcessFiles || [])
      .subscribe({
        next: () => {
          this.toast.showSuccess("Lưu tạm thành công", "Thành công");
          this.router.navigate([
            config.redirectPath || "/bpm/transaction-inbox",
          ]);
        },
        error: (error) => {
          this.toast.showError(error?.message || "Có lỗi xảy ra");
        },
      });
  }

  /**
   * Navigate back
   */
  back(redirectPath: string = "/bpm/transaction-inbox"): void {
    this.router.navigate([redirectPath]);
  }

  /**
   * Execute task decision (APPROVE/REJECT/CANCEL/etc) with confirmation dialog
   */
  executeTaskDecision<T>(config: {
    businessData: T;
    taskId: string;
    taskStatus: "APPROVE" | "REJECT" | "CANCEL" | string;
    processInstanceCode?: string;
    existingProcessFiles?: ProcessFileDto[];
    service: {
      submitApproveTask(
        request: SubmitTaskRequest<T>,
        taskId: string,
        files: ProcessFileDto[],
      ): Observable<ResponseData<void>>;
    };
    uiConfig?: {
      title?: string;
      message?: string;
      successMessage?: string;
      requiredComment?: boolean;
    };
    redirectPath?: string;
    onSuccess?: () => void;
  }): void {
    const isApprove = config.taskStatus === "APPROVE";

    const ui = {
      title:
        config.uiConfig?.title ||
        (isApprove ? "Xác nhận phê duyệt" : "Xác nhận từ chối"),
      message:
        config.uiConfig?.message ||
        (isApprove
          ? "Bạn có chắc chắn muốn phê duyệt?"
          : "Bạn có chắc chắn muốn từ chối?"),
      successMessage:
        config.uiConfig?.successMessage ||
        (isApprove ? "Phê duyệt thành công" : "Từ chối thành công"),
      requiredComment: config.uiConfig?.requiredComment ?? !isApprove,
    };

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.SMALL,
      data: {
        title: ui.title,
        message: ui.message,
        textarea: {
          placeholder: isApprove
            ? "Nhập nội dung bổ sung (nếu có)"
            : "Nhập lý do từ chối (bắt buộc)",
          rows: 3,
        },
        confirmText: "Đồng ý",
        confirmButton: {
          customType: isApprove ? "add" : "delete",
          icon: isApprove ? "thumb_up" : "thumb_down",
        },
        cancelText: "Quay lại",
        cancelButton: {
          customType: "back",
        },
      },
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res?.confirmed) {
          const comment = res.textareaValue || "";

          if (ui.requiredComment && !comment) {
            this.toast.showWarning(
              isApprove
                ? "Vui lòng nhập nội dung"
                : "Vui lòng nhập lý do từ chối",
            );
            return;
          }

          const request: SubmitTaskRequest<T> = {
            businessData: config.businessData,
            bpmData: {
              taskId: config.taskId,
              taskStatus: config.taskStatus,
              taskComment: comment,
              processInstanceCode: config.processInstanceCode || "",
              taskAudits: [],
              existingProcessFiles: config.existingProcessFiles || [],
            },
          };

          config.service
            .submitApproveTask(request, config.taskId, [])
            .subscribe({
              next: () => {
                this.toast.showSuccess(ui.successMessage, "Thành công");
                if (config.onSuccess) {
                  config.onSuccess();
                } else {
                  this.router.navigate([
                    config.redirectPath || "/bpm/transaction-inbox",
                  ]);
                }
              },
              error: (error) => {
                this.toast.showError(error?.message || "Có lỗi xảy ra");
              },
            });
        }
      },
    });
  }

  /**
   * Open success popup after starting process
   */
  private openSuccessPopup(data: StartResponse, redirectPath: string): void {
    const dialogRef = this.dialog.open(PopupTaskSuccess, {
      ...MODAL_SIZE.SMALL,
      data: data,
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.router.navigate([redirectPath]);
        }
      },
    });
  }

  /**
   * Validate required files based on processFilesTemplate
   * Files with fileTypeCode === '001' are required
   * @returns true if valid, false if missing required files
   */
  private validateRequiredFiles(
    taskProcessFiles: ProcessFileDto[],
    processFilesTemplate: ComCfgProcessFileDto[],
  ): boolean {
    const missingDocs: string[] = [];

    processFilesTemplate.forEach((template) => {
      // fileTypeCode === '001' means required
      if (template.fileTypeCode === "001") {
        // Find if this document has any files
        const taskFile = taskProcessFiles.find(
          (tf) => tf.processFileCode === template.processFileCode,
        );

        const hasFiles =
          taskFile && taskFile.files && taskFile.files.length > 0;

        if (!hasFiles) {
          missingDocs.push(template.processFileName);
        }
      }
    });

    if (missingDocs.length > 0) {
      this.toast.showWarning(
        `Vui lòng đính kèm các tài liệu bắt buộc: ${missingDocs.join(", ")}`,
        "Thiếu hồ sơ tài liệu",
      );
      return false;
    }

    return true;
  }
}
