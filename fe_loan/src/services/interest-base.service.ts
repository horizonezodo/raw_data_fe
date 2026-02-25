import { PATH } from '@/constants/path.constants';
import { URL_LOAN } from '@/constants/url.constants';
import { InterestProfileDTO } from '@/interfaces/interest-process.interface';
import { InterestServiceInterface } from "@/interfaces/interest-service.interface";
import { inject } from "@angular/core";
import { HttpClientService, StartRequest, ProcessFileDto, ResponseData, StartResponse, DraftTaskBpmRequest, SubmitTaskRequest, TaskViewResponse, ComCfgProcessFileDto, HttpOptions } from "@epas/core";
import { map, Observable } from "rxjs";
export class InterestBaseService implements InterestServiceInterface {
  protected readonly httpClient = inject(HttpClientService);
  /**
   * Tải tệp tin
   */
  downloadFile(fileId: string): Observable<Blob> {
    return this.httpClient.post<Blob>({
      path: PATH.PROCESS.DOWNLOAD,
      params: { fileId },
      url: URL_LOAN,
      responseType: 'blob',
    });
  }

  /**
   * Tải mẫu hồ sơ khách hàng
   */
  /**
   * Bắt đầu quy trình hồ sơ
   */
  startProcess(
    body: StartRequest<InterestProfileDTO>,
    taskFiles?: ProcessFileDto[],
  ): Observable<ResponseData<StartResponse>> {
    return this.postWithFiles<StartResponse>(PATH.PROCESS.START_PROCESS, body, taskFiles);
  }

  /**
   * Lưu tạm hồ sơ
   */
  saveDraft(
    body: DraftTaskBpmRequest<InterestProfileDTO>,
    taskId: string,
    taskFiles?: ProcessFileDto[],
  ): Observable<ResponseData<void>> {
    return this.postWithFiles<void>(PATH.PROCESS.SAVE_DRAFT, body, taskFiles, { taskId });
  }

  /**
   * Gửi hồ sơ chỉnh sửa
   */
  submitEditTask(
    body: SubmitTaskRequest<InterestProfileDTO>,
    taskId?: string,
    taskFiles?: ProcessFileDto[],
  ): Observable<ResponseData<void>> {
    const params = taskId ? { taskId } : undefined;
    return this.postWithFiles<void>(PATH.PROCESS.SUBMIT_TASK, body, taskFiles, params);
  }

  /**
   * Gửi hồ sơ phê duyệt
   */
  submitApproveTask(
    body: SubmitTaskRequest<InterestProfileDTO>,
    taskId?: string,
    taskFiles?: ProcessFileDto[],
  ): Observable<ResponseData<void>> {
    const params = taskId ? { taskId } : undefined;
    return this.postWithFiles<void>(PATH.PROCESS.SUBMIT_TASK, body, taskFiles, params);
  }

  getProcessFiles(processTypeCode: string) {
    const options: HttpOptions = {
      path: `${PATH.PROCESS.PROCESS_FILES}/${processTypeCode}`,
      url: URL_LOAN,
    };
    return this.httpClient.get<ResponseData<ComCfgProcessFileDto[]>>(options).pipe(
      map((response: ResponseData<ComCfgProcessFileDto[]>) => {
        return response;
      }),
    );
  }

  /**
   * Lấy chi tiết hồ sơ chờ phê duyệt
   */
  // NOSONAR
  getApprovalDetail(
    taskId: string,
  ): Observable<ResponseData<TaskViewResponse<InterestProfileDTO>>> {
    return this.httpClient.get<ResponseData<TaskViewResponse<InterestProfileDTO>>>({
      path: `${PATH.PROCESS.GET_DETAIL}/${taskId}`,
      url: URL_LOAN,
    });
  }

  /**
   * Lấy chi tiết hồ sơ chờ chỉnh sửa
   */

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
      url: URL_LOAN,
      params,
    });
  }
}
