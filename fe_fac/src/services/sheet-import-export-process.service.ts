import { PATH } from '@/constants/path.constant';
import { URL_FAC } from '@/constants/url.constant';
import { inject, Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  ProcessFileDto,
  ResponseData,
  SubmitTaskRequest,
} from '@epas/core';

@Injectable({
  providedIn: 'root',
})
export class SheetProcessService {
  private readonly httpClient = inject(HttpClientService);

  startProcess(dto: any, files?: any[], deletedFileIds?: string[], taskId?: string) {
    const formData = new FormData();
    formData.append('data', JSON.stringify(dto));

    if (files?.length) {
      this.processAndAppendFiles(formData, files);
    }

    let params: any = {};
    if (deletedFileIds?.length) params.deletedFileIds = deletedFileIds.toString();
    if (taskId) params.taskId = taskId;

    const options: HttpOptions = {
      path: PATH.SHEET_PROCESS.START_PROCESS,
      url: URL_FAC,
      body: this.createFormData(dto, files),
      params: params,
    };
    return this.httpClient.post<ResponseData<any>>(options);
  }

  submitEditTask(request: SubmitTaskRequest<any>, taskId: string, files: ProcessFileDto[]) {
    const formData = this.createFormDataWithBlob(request);
    this.processAndAppendFiles(formData, files);

    const options: HttpOptions = {
      path: PATH.SHEET_PROCESS.SUBMIT_EDIT,
      url: URL_FAC,
      body: this.createFormData(request, files),
      params: { taskId },
    };
    return this.httpClient.post<ResponseData<void>>(options);
  }

  submitApproveTask(dto: SubmitTaskRequest<any>, taskId?: string, taskFiles?: ProcessFileDto[]) {
    const options: HttpOptions = {
      path: PATH.SHEET_PROCESS.SUBMIT_APPROVE,
      url: URL_FAC,
      body: this.createFormData(dto, taskFiles),
      params: taskId ? { taskId } : undefined,
    };
    return this.httpClient.post<ResponseData<void>>(options);
  }

  getDetail(taskId: string) {
    const options: HttpOptions = {
      path: PATH.SHEET_PROCESS.GET_DETAIL + '/' + taskId,
      url: URL_FAC,
    };
    return this.httpClient.get<ResponseData<any>>(options);
  }

  downloadFile(fileId: string) {
    const options: HttpOptions = {
      path: PATH.SHEET_PROCESS.DOWNLOAD_FILE,
      url: URL_FAC,
      responseType: 'blob',
      params: { fileId },
    };
    return this.httpClient.post<Blob>(options);
  }

  /**
   * Hàm dùng chung để xử lý việc duyệt mảng file và append vào FormData
   */
  private processAndAppendFiles(formData: FormData, fileGroups: any[]): void {
    for (const group of fileGroups) {
      const fileKey = group.processFileCode || group.fileCode;
      const files = group.files;
      if (!fileKey || !Array.isArray(files)) continue;
      for (const item of files) {
        const fileToAppend = item instanceof File ? item : item?.file;
        if (fileToAppend instanceof File) {
          formData.append(fileKey, fileToAppend);
        }
      }
    }
  }

  /**
   * Tạo FormData với JSON Blob (dùng cho submitEdit và submitApprove)
   */
  private createFormDataWithBlob(data: unknown): FormData {
    const formData = new FormData();
    const jsonBlob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    formData.append('data', jsonBlob);
    return formData;
  }

  private createFormData(data: any, taskFiles?: ProcessFileDto[]): FormData {
    const formData = new FormData();

    const jsonBlob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    formData.append('data', jsonBlob);
    console.log('taskfiles: ', taskFiles);

    if (!taskFiles?.length) return formData;

    for (const group of taskFiles) {
      this.appendGroupFilesToFormData(formData, group);
    }

    return formData;
  }

  private appendGroupFilesToFormData(formData: FormData, group: any): void {
    const fileKey = group.processFileCode;
    const innerFiles = group.files;

    if (!fileKey || !Array.isArray(innerFiles)) return;

    for (const item of innerFiles) {
      const actualFile = item instanceof File ? item : item?.file;

      if (actualFile instanceof File) {
        formData.append(fileKey, actualFile);
      }
    }
  }
}
