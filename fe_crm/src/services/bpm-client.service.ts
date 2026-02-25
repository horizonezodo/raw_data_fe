import { inject, Injectable } from '@angular/core';
import {
  ComCfgProcessFileDto,
  DraftTaskBpmRequest,
  HttpClientService,
  HttpOptions,
  ProcessFileDto,
  ResponseData,
  StartRequest,
  StartResponse,
  SubmitTaskRequest,
  TaskViewResponse,
} from '@epas/core';
import { URL_CRM } from '@/constants/url.constant';
import { PATH } from '@/constants/path.constant';
import { map, Observable, of, tap } from 'rxjs';
import { CustomerProfileDto } from '@/interfaces/customer-register.interface';

@Injectable({
  providedIn: 'root',
})
export class BpmClientService {
  private readonly httpClient = inject(HttpClientService);
  private readonly fileCache = new Map<string, Blob>();

  getProcessFiles(processTypeCode: string) {
    const options: HttpOptions = {
      path: `${PATH.BPM_CLIENT.PROCESS_FILES}/${processTypeCode}`,
      url: URL_CRM,
    };
    return this.httpClient.get<ResponseData<ComCfgProcessFileDto[]>>(options).pipe(
      map((response: ResponseData<ComCfgProcessFileDto[]>) => {
        return response;
      }),
    );
  }

  /**
   * Tải tệp tin
   */
  downloadFile(fileId: string): Observable<Blob> {
    const cachedBlob = this.fileCache.get(fileId);
    if (cachedBlob) {
      return of(cachedBlob);
    }

    return this.httpClient
      .post<Blob>({
        path: PATH.BPM_CLIENT.DOWNLOAD,
        params: { fileId },
        url: URL_CRM,
        responseType: 'blob',
      })
      .pipe(
        tap((blob) => {
          if (blob) {
            this.fileCache.set(fileId, blob);
          }
        }),
      );
  }

  /**
   * Bắt đầu quy trình hồ sơ
   */
  startProcess(
    body: StartRequest<CustomerProfileDto>,
    taskFiles?: ProcessFileDto[],
  ): Observable<ResponseData<StartResponse>> {
    return this.postWithFiles<StartResponse>(PATH.BPM_CLIENT.START_PROCESS, body, taskFiles);
  }

  /**
   * Lưu tạm hồ sơ
   */
  saveDraft(
    body: DraftTaskBpmRequest<CustomerProfileDto>,
    taskId: string,
    taskFiles?: ProcessFileDto[],
  ): Observable<ResponseData<void>> {
    return this.postWithFiles<void>(PATH.BPM_CLIENT.SAVE_DRAFT, body, taskFiles, { taskId });
  }

  /**
   * Gửi hồ sơ chỉnh sửa
   */
  submitEditTask(
    body: SubmitTaskRequest<CustomerProfileDto>,
    taskId?: string,
    taskFiles?: ProcessFileDto[],
  ): Observable<ResponseData<void>> {
    const params = taskId ? { taskId } : undefined;
    return this.postWithFiles<void>(PATH.BPM_CLIENT.SUBMIT_EDIT_TASK, body, taskFiles, params);
  }

  /**
   * Gửi hồ sơ phê duyệt
   */
  submitApproveTask(
    body: SubmitTaskRequest<CustomerProfileDto>,
    taskId?: string,
    taskFiles?: ProcessFileDto[],
  ): Observable<ResponseData<void>> {
    const params = taskId ? { taskId } : undefined;
    return this.postWithFiles<void>(PATH.BPM_CLIENT.SUBMIT_APPROVE_TASK, body, taskFiles, params);
  }

  /**
   * Lấy chi tiết hồ sơ chờ phê duyệt
   */
  getApprovalDetail(
    taskId: string,
  ): Observable<ResponseData<TaskViewResponse<CustomerProfileDto>>> {
    return this.httpClient.get<ResponseData<TaskViewResponse<CustomerProfileDto>>>({
      path: `${PATH.BPM_CLIENT.GET_APPROVAL_DETAIL}/${taskId}`,
      url: URL_CRM,
    });
  }

  /**
   * Lấy chi tiết hồ sơ chờ chỉnh sửa
   */
  getEditDetail(taskId: string): Observable<ResponseData<TaskViewResponse<CustomerProfileDto>>> {
    return this.httpClient.get<ResponseData<TaskViewResponse<CustomerProfileDto>>>({
      path: `${PATH.BPM_CLIENT.GET_EDIT_DETAIL}/${taskId}`,
      url: URL_CRM,
    });
  }

  /**
   * Build FormData từ JSON data và danh sách files đính kèm
   */
  protected postWithFiles<T>(
    path: string,
    body: any,
    taskFiles?: ProcessFileDto[],
    params?: any,
  ): Observable<ResponseData<T>> {
    const formData = new FormData();
    formData.append('data', JSON.stringify(body));

    if (taskFiles && taskFiles.length > 0) {
      const filesToAppend = taskFiles
        .filter(
          (taskFile) => taskFile.files && taskFile.files.length > 0 && taskFile.processFileCode,
        )
        .flatMap((taskFile) =>
          taskFile
            .files!.filter((file) => (file as any).file instanceof File)
            .map((file) => ({
              fileCode: taskFile.processFileCode!,
              file: (file as any).file as File,
            })),
        );
      for (const { fileCode, file } of filesToAppend) {
        formData.append(fileCode, file);
      }
    }

    return this.httpClient.post<ResponseData<T>>({
      path,
      body: formData,
      url: URL_CRM,
      params,
    });
  }
}
