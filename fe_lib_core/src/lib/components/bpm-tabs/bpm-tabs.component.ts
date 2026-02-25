import {
  Component,
  Input,
  Output,
  EventEmitter,
  ContentChildren,
  QueryList,
  TemplateRef,
  AfterContentInit,
  OnChanges,
  SimpleChanges,
  inject,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { Router } from "@angular/router";

import { TabFlexComponent } from "../tab-flex/tab-flex.component";
import { TaskProcessFileComponent } from "../task-process-file/task-process-file";
import { TaskAuditComponent } from "../task-audit/task-audit";
import { TaskActivityLogComponent } from "../task-activity-log/task-activity-log.component";
import { BtnComponent } from "../btn/btn.component";
import { ComCfgProcessFileDto } from "../../interfaces/task-process-file.interface";
import {
  BpmTabConfig,
  BpmData,
  BpmTabMode,
  BpmActionService,
  BpmActionConfig,
} from "./bpm-tabs.interface";
import { BpmFormActionsService } from "../../services/bpm-form-actions.service";
import { ValueResolverMap } from "../../utils/task-audit.utils";

@Component({
  selector: "lib-bpm-tabs",
  standalone: true,
  imports: [
    CommonModule,
    TabFlexComponent,
    TaskProcessFileComponent,
    TaskAuditComponent,
    TaskActivityLogComponent,
    BtnComponent,
  ],
  templateUrl: "./bpm-tabs.component.html",
  styleUrls: ["./bpm-tabs.component.scss"],
  host: {
    class: "h-100 d-block",
  },
})
export class BpmTabsComponent implements AfterContentInit, OnChanges {
  // Inject services for automatic action handling
  private readonly router = inject(Router);
  private readonly bpmActions = inject(BpmFormActionsService, {
    optional: true,
  });

  // BPM Data
  @Input() bpmData?: BpmData;

  // Business tabs configuration
  @Input() businessTabs: BpmTabConfig[] = [];

  // Mode: edit, approve, view
  @Input() mode: BpmTabMode = "view";

  // Task process file inputs
  @Input() processFilesTemplate: ComCfgProcessFileDto[] = [];
  @Input() downloadFileFn?: (fileId: string) => any;

  // Control which BPM tabs to show
  @Input() showProcessFile = true;
  @Input() showAudit = false;
  @Input() showActivityLog = true;

  // Field name mapping for audit display
  @Input() fieldNameMap: Record<string, string> = {};

  // Value resolver mapping for code-to-display-name resolution in audit
  @Input() valueResolverMap: ValueResolverMap = {};

  // New inputs for modal wrapper and actions
  @Input() title?: string; // Modal title
  @Input() subTitle?: string; // Modal title
  @Input() actionService?: BpmActionService; // Service with action handlers (for custom override)
  @Input() bpmActionConfig?: BpmActionConfig; // Auto action config (recommended approach)
  @Input() showModalWrapper = true; // Whether to wrap with modal-container

  // Outputs
  @Output() taskFilesChange = new EventEmitter<any[]>();
  @Output() deletedFileIdsChange = new EventEmitter<string[]>();
  @Output() tabChange = new EventEmitter<number>();

  // Content projection
  @ContentChildren(TemplateRef) businessTabTemplates!: QueryList<
    TemplateRef<any>
  >;

  // Internal state
  selectedTab = 0;
  allTabs: BpmTabConfig[] = [];
  businessTabTemplatesArray: TemplateRef<any>[] = [];

  ngAfterContentInit(): void {
    this.businessTabTemplatesArray = this.businessTabTemplates.toArray();
    this.buildTabs();
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Rebuild tabs when businessTabs, showProcessFile, showAudit, or showActivityLog changes
    if (
      changes["businessTabs"] ||
      changes["showProcessFile"] ||
      changes["showAudit"] ||
      changes["showActivityLog"]
    ) {
      this.buildTabs();
    }
  }

  private buildTabs(): void {
    // Start with provided business tabs
    this.allTabs = [...(this.businessTabs || [])];

    // Check existing system tabs
    const hasProcessFile = this.allTabs.some((t) => t.type === "processFile");
    const hasAudit = this.allTabs.some((t) => t.type === "audit");
    const hasActivityLog = this.allTabs.some((t) => t.type === "activityLog");

    // Calculate next available ID (avoid conflicts)
    let nextId =
      this.allTabs.length > 0
        ? Math.max(...this.allTabs.map((t) => t.id)) + 1
        : 0;

    if (this.showAudit && !hasAudit) {
      this.allTabs.push({
        id: nextId++,
        label: "Thông tin điều chỉnh",
        type: "audit",
      });
    }
    // Add missing system tabs if enabled
    if (this.showProcessFile && !hasProcessFile) {
      this.allTabs.push({
        id: nextId++,
        label: "Hồ sơ đính kèm",
        type: "processFile",
      });
    }

    if (this.showActivityLog && !hasActivityLog) {
      this.allTabs.push({
        id: nextId++,
        label: "Lưu vết tác vụ",
        type: "activityLog",
      });
    }

    // Default type to 'business' if undefined
    this.allTabs.forEach((t) => {
      if (!t.type) t.type = "business";
    });
  }

  handleTabChange(tabId: number): void {
    this.selectedTab = tabId;
    this.tabChange.emit(tabId);
  }

  getTemplate(tab: BpmTabConfig): TemplateRef<any> | null {
    if (tab.type !== "business") return null;

    // Find index among business-only tabs to match with templates
    const businessTabsOnly = this.businessTabs.filter(
      (t) => !t.type || t.type === "business",
    );
    const index = businessTabsOnly.findIndex((t) => t.id === tab.id);

    return index >= 0 && index < this.businessTabTemplatesArray.length
      ? this.businessTabTemplatesArray[index]
      : null;
  }

  isBusinessTab(tab: BpmTabConfig): boolean {
    return !tab.type || tab.type === "business";
  }

  isProcessFileTab(tab: BpmTabConfig): boolean {
    return tab.type === "processFile";
  }

  isAuditTab(tab: BpmTabConfig): boolean {
    return tab.type === "audit";
  }

  isActivityLogTab(tab: BpmTabConfig): boolean {
    return tab.type === "activityLog";
  }

  get isEditMode(): boolean {
    return this.mode === "edit";
  }

  onTaskFilesChange(files: any[]): void {
    this.taskFilesChange.emit(files);
  }

  onDeletedFileIdsChange(ids: string[]): void {
    this.deletedFileIdsChange.emit(ids);
  }

  // Button visibility computed properties
  // Note: mode === 'view' is treated as COMPLETE status
  get shouldShowComplete(): boolean {
    if (this.bpmActionConfig?.buttons?.showComplete === false) return false;
    if (this.mode === "view") return false; // view mode = COMPLETE
    if (this.mode !== "edit") return false;
    return true;
  }

  get shouldShowApprove(): boolean {
    if (this.bpmActionConfig?.buttons?.showApprove === false) return false;
    if (this.mode === "view") return false; // view mode = COMPLETE
    if (this.mode !== "approve") return false;
    return true;
  }

  get shouldShowReject(): boolean {
    if (this.bpmActionConfig?.buttons?.showReject === false) return false;
    return this.shouldShowApprove; // Same logic as approve
  }

  get shouldShowCancel(): boolean {
    if (this.bpmActionConfig?.buttons?.showCancel === false) return false;
    if (!this.bpmActionConfig?.taskId) return false;
    return this.shouldShowComplete; // Same logic as complete
  }

  get shouldShowSaveDraft(): boolean {
    if (this.bpmActionConfig?.buttons?.showSaveDraft === true) return true;
    // Default to false if not explicitly enabled
    return false;
  }

  get shouldShowBack(): boolean {
    if (this.bpmActionConfig?.buttons?.showBack === false) return false;
    return true; // Always show
  }

  // Action handlers - use bpmActionConfig if provided, otherwise fallback to actionService
  handleComplete(): void {
    if (this.actionService?.onComplete) {
      this.actionService.onComplete();
      return;
    }

    if (!this.bpmActionConfig || !this.bpmActions) return;

    const config = this.bpmActionConfig;
    const formGroup = config.formGroup;

    // Validate form if provided
    if (formGroup && formGroup.invalid) {
      formGroup.markAllAsTouched();
      return;
    }

    const businessData = config.getBusinessData();
    if (!businessData) return;

    if (config.taskId) {
      // Edit mode - submit task
      this.bpmActions.submitEditTask({
        businessData,
        taskId: config.taskId,
        processInstanceCode: config.processInstanceCode,
        taskProcessFiles: config.getProcessFiles?.() || [],
        existingProcessFiles: config.getExistingProcessFiles?.() || [],
        service: config.service,
        redirectPath: config.redirectPath || "/bpm/transaction-inbox",
        audits: config.audits,
        taskStatus: "SEND_APPROVE",
        processFilesTemplate: this.processFilesTemplate,
      } as any);
    } else {
      // Init mode - start process
      this.bpmActions.saveProcess({
        businessData,
        taskProcessFiles: config.getProcessFiles?.() || [],
        existingProcessFiles: config.getExistingProcessFiles?.() || [],
        service: config.service,
        redirectPath: config.redirectPath || "/bpm/transaction-inbox",
        audits: config.audits,
        processFilesTemplate: this.processFilesTemplate,
        processDefinitionKey: config.processDefinitionKey,
      });
    }
  }

  handleApprove(): void {
    if (this.actionService?.onApprove) {
      this.actionService.onApprove();
      return;
    }

    if (
      !this.bpmActionConfig ||
      !this.bpmActions ||
      !this.bpmActionConfig.taskId
    )
      return;

    const config = this.bpmActionConfig;
    const businessData = config.getBusinessData();
    if (!businessData) return;

    this.bpmActions.executeTaskDecision({
      businessData,
      taskId: config.taskId,
      taskStatus: "APPROVE",
      service: config.service,
      onSuccess: () =>
        this.router.navigate([config.redirectPath || "/bpm/transaction-inbox"]),
      existingProcessFiles: config.getExistingProcessFiles?.() || [],
    });
  }

  handleReject(): void {
    if (this.actionService?.onReject) {
      this.actionService.onReject();
      return;
    }

    if (
      !this.bpmActionConfig ||
      !this.bpmActions ||
      !this.bpmActionConfig.taskId
    )
      return;

    const config = this.bpmActionConfig;
    const businessData = config.getBusinessData();
    if (!businessData) return;

    this.bpmActions.executeTaskDecision({
      businessData,
      taskId: config.taskId,
      taskStatus: "REJECT",
      service: config.service,
      onSuccess: () =>
        this.router.navigate([config.redirectPath || "/bpm/transaction-inbox"]),
      existingProcessFiles: config.getExistingProcessFiles?.() || [],
    });
  }

  handleCancel(): void {
    if (this.actionService?.onCancel) {
      this.actionService.onCancel();
      return;
    }

    if (
      !this.bpmActionConfig ||
      !this.bpmActions ||
      !this.bpmActionConfig.taskId
    )
      return;

    const config = this.bpmActionConfig;
    const businessData = config.getBusinessData();
    if (!businessData) return;

    this.bpmActions.submitEditTask({
      businessData,
      taskId: config.taskId,
      processInstanceCode: config.processInstanceCode,
      taskProcessFiles: config.getProcessFiles?.() || [],
      existingProcessFiles: config.getExistingProcessFiles?.() || [],
      service: config.service,
      redirectPath: config.redirectPath || "/bpm/transaction-inbox",
      audits: config.audits,
      taskStatus: "CANCEL",
      processFilesTemplate: this.processFilesTemplate,
    } as any);
  }

  handleSaveDraft(): void {
    if (this.actionService?.onSaveDraft) {
      this.actionService.onSaveDraft();
      return;
    }

    if (!this.bpmActionConfig || !this.bpmActions) return;

    const config = this.bpmActionConfig;

    const businessData = config.getBusinessData();
    if (!businessData) return;

    this.bpmActions.saveDraft({
      businessData,
      taskId: config.taskId,
      processInstanceCode: config.processInstanceCode,
      taskProcessFiles: config.getProcessFiles?.() || [],
      existingProcessFiles: config.getExistingProcessFiles?.() || [],
      service: config.service,
      redirectPath: config.redirectPath || "/bpm/transaction-inbox",
      originalBusinessData: config.originalBusinessData,
      processFilesTemplate: this.processFilesTemplate,
    } as any);
  }

  handleBack(): void {
    if (this.actionService?.onBack) {
      this.actionService.onBack();
      return;
    }

    // Default: navigate to redirectPath or default inbox
    const redirectPath =
      this.bpmActionConfig?.redirectPath || "/bpm/transaction-inbox";
    this.router.navigate([redirectPath]);
  }
}
