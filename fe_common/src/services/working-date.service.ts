import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import {
  WorkingDate,
  WorkingDateSearchRequest,
  YearInit,
} from '@/interfaces/working-date.interface';
import { inject, Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
  } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class WorkingDateService {
  private readonly httpClient = inject(HttpClientService);

  /**
   * Lấy tất cả lịch làm việc (có filter nếu cần)
   */
  searchAll(data?: WorkingDateSearchRequest) {
    const options: HttpOptions = {
      path: PATH.CALENDAR.SEARCH,
      url: URL_COMMON,
      body: { ...data },
    };

    return this.httpClient
      .post<ResponseData<WorkingDate[]>>(options)
      .pipe(
        map((response) => {
          return response;
        })
      );
  }


  /**
   * Tìm kiếm lịch làm việc theo params
   */
  search(params?: any) {
    const options: HttpOptions = {
      path: PATH.CALENDAR.SEARCH,
      url: URL_COMMON,
      params,
    };
    return this.httpClient
      .get<ResponseData<PageResponse<WorkingDate[]>>>(options)
      .pipe(map((response) => response));
  }

  /**
   * Lấy chi tiết lịch làm việc theo id
   */
  getDetail(id: string) {
    const options: HttpOptions = {
      path: PATH.CALENDAR.GET_DETAIL + '/' + id,
      url: URL_COMMON,
    };
    return this.httpClient
      .get<ResponseData<WorkingDate>>(options)
      .pipe(map((response) => response));
  }

  /**
   * Tạo mới lịch làm việc
   */
  registerWorkingDate(data: WorkingDate) {
    const options: HttpOptions = {
      path: PATH.CALENDAR.REGISTER,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<void>>(options).pipe(map((response) => response));
  }


  abortWorkingDate(data: Partial<WorkingDate>) {
    const options: HttpOptions = {
      path: PATH.CALENDAR.abort,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<void>>(options).pipe(map((response) => response));
  }
  /**
   * Cập nhật lịch làm việc
   */
  update(data: WorkingDate) {
    const options: HttpOptions = {
      path: PATH.CALENDAR.UPDATE,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.put<ResponseData<void>>(options).pipe(map((response) => response));
  }

  /**
   * Xóa lịch làm việc theo id
   */
  delete(id: string) {
    const options: HttpOptions = {
      path: PATH.CALENDAR.DELETE + '/' + id,
      url: URL_COMMON,
    };
    return this.httpClient.delete<ResponseData<void>>(options).pipe(map((response) => response));
  }

  initWorkingYear(data: YearInit) {
    const options: HttpOptions = {
      path: PATH.CALENDAR.INIT_WORKING_YEAR,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<void>>(options).pipe(
      map((response) => response)
    );
  }
}
