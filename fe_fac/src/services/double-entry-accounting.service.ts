import { PATH } from '@/constants/path.constant';
import { URL_FAC } from '@/constants/url.constant';
import { DoubleEntryAcct } from '@/interfaces/double-entry-acct.interface';
import { UserTaskDecision } from '@/interfaces/user-task.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ProcessFileDto, ResponseData, StartRequest, StartResponse, SubmitTaskRequest, TaskViewResponse } from '@epas/core';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DoubleEntryAccountingService {
  private readonly httpClient = inject(HttpClientService);

  downloadFile = (fileId: string) => {
    const options: HttpOptions = {
      path: PATH.DOUBLE_ENTRY_ACCT.DOWNLOAD,
      params: { fileId },
      url: URL_FAC,
      responseType: 'blob',
    };
    return this.httpClient.post<Blob>(options);
  };

  startProcess(
    body: StartRequest<DoubleEntryAcct>,
    taskFiles?: ProcessFileDto[],
  ): Observable<ResponseData<StartResponse>> {
    return this.postWithFiles<StartResponse>(PATH.BPM_CLIENT.START_PROCESS, body, taskFiles);
  }

  getDetail(taskId?: string) {
    const options: HttpOptions = {
      path: PATH.DOUBLE_ENTRY_ACCT.GET_DETAIL,
      url: URL_FAC,
      params: { taskId },
    };
    return this.httpClient.get<ResponseData<TaskViewResponse<DoubleEntryAcct>>>(options).pipe(
      map((response: ResponseData<TaskViewResponse<DoubleEntryAcct>>) => {
        return response;
      }),
    );
  }

  executeBpmTask(data: UserTaskDecision) {
    const options: HttpOptions = {
      path: PATH.DOUBLE_ENTRY_ACCT.USER_TASK,
      url: URL_FAC,
      body: data,
    };
    return this.httpClient.post<ResponseData<void>>(options).pipe(
      map((response: ResponseData<void>) => {
        return response;
      }),
    );
  }

  edit(
    body: DoubleEntryAcct,
    processInstanceCode: string,
    taskStatus: string,
    approvalResult: string,
  ) {
    const options: HttpOptions = {
      path: PATH.DOUBLE_ENTRY_ACCT.EDIT,
      url: URL_FAC,
      body: body,
      params: { processInstanceCode, taskStatus, approvalResult },
    };
    return this.httpClient.put<ResponseData<void>>(options).pipe(
      map((response: ResponseData<void>) => {
        return response;
      }),
    );
  }

  submitEditTask(
    body: SubmitTaskRequest<DoubleEntryAcct>,
    taskId?: string,
    taskFiles?: ProcessFileDto[],
  ): Observable<ResponseData<void>> {
    const params = taskId ? { taskId } : undefined;

    return this.postWithFiles<void>(PATH.BPM_CLIENT.SUBMIT_TASK, body, taskFiles, params);
  }

    submitApproveTask(
      body: SubmitTaskRequest<DoubleEntryAcct>,
      taskId?: string,
      taskFiles?: ProcessFileDto[],
    ): Observable<ResponseData<void>> {
      const params = taskId ? { taskId } : undefined;
      return this.postWithFiles<void>(PATH.BPM_CLIENT.SUBMIT_TASK, body, taskFiles, params);
    }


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
