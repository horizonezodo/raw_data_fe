import { CommentDto, TrackingDto } from "./task-activity-log.interface";
import { ProcessFileDto } from "./task-process-file.interface";
import { AuditDto } from "./task-audit.interface";
import { Observable } from 'rxjs';

export interface StartBpmData {
  processDefinitionKey?: string;
  taskComment?: string;
  taskAudits?: AuditDto[];
  existingProcessFiles?: ProcessFileDto[];
}

export interface SubmitTaskBpmData {
  taskId?: string;
  taskStatus?: string;
  taskComment?: string;
  processInstanceCode?: string;
  taskAudits?: AuditDto[];
  existingProcessFiles?: ProcessFileDto[];
}

export interface DraftTaskBpmData {
  taskId?: string;
  processInstanceCode?: string;
  existingProcessFiles?: ProcessFileDto[];
  taskAudits?: AuditDto[];
}

export interface TaskViewBpmData {
  processInstanceCode?: string;
  businessStatus?: string;
  taskProcessFiles?: ProcessFileDto[];
  taskComments?: CommentDto[];
  taskTrackings?: TrackingDto[];
  taskAudits?: AuditDto[];
}

export interface StartRequest<T> {
  businessData?: T;
  bpmData?: StartBpmData;
}

export interface SubmitTaskRequest<T> {
  businessData?: T;
  bpmData?: SubmitTaskBpmData;
}

export interface DraftTaskBpmRequest<T> {
  businessData?: T;
  bpmData?: DraftTaskBpmData;
}

export interface StartResponse {
  processInstanceCode?: string;
  processInstanceId?: string;
}

export interface TaskViewResponse<T> {
  businessData?: T;
  bpmData?: TaskViewBpmData;
}

/**
 * Generic BPM Service Interface
 * Services implementing this can be used with BpmFormActionsService
 */
export interface BpmServiceInterface<TBusinessData> {
  /**
   * Start a new BPM process
   */
  startProcess(
    request: StartRequest<TBusinessData>,
    files: ProcessFileDto[]
  ): Observable<any>;

  /**
   * Submit/Complete an edit task
   */
  submitEditTask(
    request: SubmitTaskRequest<TBusinessData>,
    taskId: string,
    files: ProcessFileDto[]
  ): Observable<any>;

  /**
   * Save draft
   */
  saveDraft(
    request: DraftTaskBpmRequest<TBusinessData>,
    taskId: string,
    files: ProcessFileDto[]
  ): Observable<any>;
}
