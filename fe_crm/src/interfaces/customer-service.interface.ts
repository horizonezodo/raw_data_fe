import { Observable } from 'rxjs';
import {
  StartRequest,
  StartResponse,
  SubmitTaskRequest,
  DraftTaskBpmRequest,
  TaskViewResponse,
  ProcessFileDto,
  ResponseData
} from '@epas/core';
import { CustomerProfileDto } from '@/interfaces/customer-register.interface';

export interface CustomerServiceInterface {
  downloadFile(fileId: string): Observable<Blob>;
  startProcess(
    Dto: StartRequest<CustomerProfileDto>,
    taskFiles?: ProcessFileDto[],
  ): Observable<ResponseData<StartResponse>>;
  saveDraft(
    Dto: DraftTaskBpmRequest<CustomerProfileDto>,
    taskId: string,
    taskFiles?: ProcessFileDto[],
  ): Observable<ResponseData<void>>;
  submitEditTask(
    Dto: SubmitTaskRequest<CustomerProfileDto>,
    taskId?: string,
    taskFiles?: ProcessFileDto[],
  ): Observable<ResponseData<void>>;
  submitApproveTask(
    Dto: SubmitTaskRequest<CustomerProfileDto>,
    taskId?: string,
    taskFiles?: ProcessFileDto[],
  ): Observable<ResponseData<void>>;
  getApprovalDetail(taskId: string): Observable<ResponseData<TaskViewResponse<CustomerProfileDto>>>;
  getEditDetail(taskId: string): Observable<ResponseData<TaskViewResponse<CustomerProfileDto>>>;
}
