import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
} from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import {
  BaseReportInfo,
  ItemMenuReport,
  ReportInfo,
  ReportInfoSearch,
} from '../../models';

@Injectable({
  providedIn: 'root',
})
export class ReportService {
  constructor(private httpClient: HttpClientService) {}

  getMenuReport() {
    const options: HttpOptions = {
      path: PATH.REPORT.GET_MENU,
      url: URL_BUS_COMMON,
    };

    return this.httpClient.get<ResponseData<ItemMenuReport[]>>(options).pipe(
      map((res) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      })
    );
  }

  getAll(params?: ReportInfoSearch, data?: any) {
    const options: HttpOptions = {
      path: PATH.REPORT.GET_ALL,
      url: URL_BUS_COMMON,
      params,
      body: data,
    };

    return this.httpClient
      .post<ResponseData<PageResponse<BaseReportInfo[]>>>(options)
      .pipe(
        map((res) => {
          if (res.status === 200) {
            return res.data;
          }
          throw new Error(res.message || 'Có lỗi xảy ra');
        })
      );
  }

  getDetail(reportId: string) {
    const options: HttpOptions = {
      path: PATH.REPORT.GET_DETAIL + '/' + reportId,
      url: URL_BUS_COMMON,
    };

    return this.httpClient
      .get<ResponseData<ReportInfo>>(options)
      .pipe(map((response: ResponseData<ReportInfo>) => response));
  }

  create(data: FormData) {
    const options: HttpOptions = {
      path: PATH.REPORT.CREATE,
      url: URL_BUS_COMMON,
      body: data,
    };

    return this.httpClient
      .post<ResponseData<ReportInfo>>(options)
      .pipe(map((response: ResponseData<ReportInfo>) => response));
  }

  update(reportId: string, data: FormData) {
    const options: HttpOptions = {
      path: PATH.REPORT.UPDATE + '/' + reportId,
      url: URL_BUS_COMMON,
      body: data,
    };

    return this.httpClient
      .put<ResponseData<ReportInfo>>(options)
      .pipe(map((response: ResponseData<ReportInfo>) => response));
  }

  delete(reportId: string) {
    const options: HttpOptions = {
      path: PATH.REPORT.DELETE + '/' + reportId,
      url: URL_BUS_COMMON,
    };
    return this.httpClient.delete<ResponseData<{}>>(options).pipe(
      map((response: ResponseData<{}>) => {
        return response;
      })
    );
  }

  downloadExcel(data: ReportInfoSearch, fileName: string) {
    const options: HttpOptions = {
      path: PATH.REPORT.EXPORT_EXCEL + '/' + fileName,
      url: URL_BUS_COMMON,
      responseType: 'blob',
      observe: 'response',
      body: { ...data },
    };
    return this.httpClient.post<Blob>(options).pipe(
      map((response: Blob) => {
        return response;
      })
    );
  }

  checkExist(reportCode: string) {
    const options: HttpOptions = {
      path: PATH.REPORT.CHECK_EXIST,
      url: URL_BUS_COMMON,
      params: {
        reportCode: reportCode,
      },
    };
    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((res: ResponseData<boolean>) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      })
    );
  }
}
