import {
  StartRequest,
  ProcessFileDto,
  ResponseData,
  StartResponse,
  DraftTaskBpmRequest,
  SubmitTaskRequest,
  TaskViewResponse,
} from '@epas/core';
import { Observable } from "rxjs";
import { InterestProfileDTO } from './interest-process.interface';

export interface InterestServiceInterface {
  downloadFile(fileId: string): Observable<Blob>;
  startProcess(
    Dto: StartRequest<InterestProfileDTO>,
    taskFiles?: ProcessFileDto[],
  ): Observable<ResponseData<StartResponse>>;
  saveDraft(
    Dto: DraftTaskBpmRequest<InterestProfileDTO>,
    taskId: string,
    taskFiles?: ProcessFileDto[],
  ): Observable<ResponseData<void>>;
  submitEditTask(
    Dto: SubmitTaskRequest<InterestProfileDTO>,
    taskId?: string,
    taskFiles?: ProcessFileDto[],
  ): Observable<ResponseData<void>>;
  submitApproveTask(
    Dto: SubmitTaskRequest<InterestProfileDTO>,
    taskId?: string,
    taskFiles?: ProcessFileDto[],
  ): Observable<ResponseData<void>>;
  getApprovalDetail(taskId: string): Observable<ResponseData<TaskViewResponse<InterestProfileDTO>>>;
}
