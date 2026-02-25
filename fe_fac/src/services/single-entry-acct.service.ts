import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

import {
  HttpClientService,
  HttpOptions,
  ProcessFileDto,
  ResponseData,
  StartRequest,
  StartResponse, SubmitTaskRequest, TaskViewResponse
} from '@epas/core';
import { PATH } from '@/constants/path.constant';
import { URL_FAC } from '@/constants/url.constant';
import {
  SingleEntryAcctProcessDTO, SingleEntryAcctResDTO
} from '@/interfaces/account-entry-process.interface';

@Injectable({
  providedIn: 'root',
})
export class SingleEntryAcctService {
  private readonly httpClient = inject(HttpClientService);

  startProcess(
    body: StartRequest<SingleEntryAcctProcessDTO>,
    taskFiles?: ProcessFileDto[],
  ): Observable<ResponseData<StartResponse>> {
    return this.postWithFiles<StartResponse>(PATH.ENTRY_PROCESS.START_PROCESS, body, taskFiles);
  }

  getApprovalDetail(taskId: string) {
    const options: HttpOptions = {
      path: `${PATH.ENTRY_PROCESS.GET_APPROVAL_DETAIL}/${taskId}`,
      url: URL_FAC,
    };
    return this.httpClient.get<ResponseData<TaskViewResponse<SingleEntryAcctResDTO>>>(options).pipe(
      map((response: ResponseData<TaskViewResponse<SingleEntryAcctResDTO>>) => {
        return response;
      }),
    );
  }

  getEditDetail(taskId: string) {
    const options: HttpOptions = {
      path: `${PATH.ENTRY_PROCESS.GET_EDIT_DETAIL}/${taskId}`,
      url: URL_FAC,
    };
    return this.httpClient.get<ResponseData<TaskViewResponse<SingleEntryAcctResDTO>>>(options).pipe(
      map((response: ResponseData<TaskViewResponse<SingleEntryAcctResDTO>>) => {
        return response;
      }),
    );
  }

  downloadFile = (fileId: string) => {
    const options: HttpOptions = {
      path: PATH.ENTRY_PROCESS.DOWNLOAD,
      params: { fileId },
      url: URL_FAC,
      responseType: 'blob',
    };
    return this.httpClient.post<Blob>(options);
  };

  /**
   * Gửi hồ sơ chỉnh sửa
   */
  submitEditTask(
    body: SubmitTaskRequest<SingleEntryAcctProcessDTO>,
    taskId?: string,
    taskFiles?: ProcessFileDto[],
  ): Observable<ResponseData<void>> {
    const params = taskId ? { taskId } : undefined;
    return this.postWithFiles<void>(PATH.ENTRY_PROCESS.SUBMIT_EDIT_TASK, body, taskFiles, params);
  }

  /**
   * Gửi hồ sơ phê duyệt
   */
  submitApproveTask(
    body: SubmitTaskRequest<SingleEntryAcctProcessDTO>,
    taskId?: string,
    taskFiles?: ProcessFileDto[],
  ): Observable<ResponseData<void>> {
    const params = taskId ? { taskId } : undefined;
    return this.postWithFiles<void>(PATH.ENTRY_PROCESS.SUBMIT_APPROVE_TASK, body, taskFiles, params);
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
      url: URL_FAC,
      params,
    });
  }
}
