import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageableRequest,
  ResponseData,
  SearchFilter,
} from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import { ComCfgReportGroupModel } from '../../models';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ReportGroupService {
  constructor(private httpClient: HttpClientService) {}

  getFull() {
    const options: HttpOptions = {
      path: PATH.REPORT_GROUP.GET_FULL,
      url: URL_BUS_COMMON,
    };
    return this.httpClient
      .get<ResponseData<ComCfgReportGroupModel[]>>(options)
      .pipe(
        map((response: ResponseData<ComCfgReportGroupModel[]>) => {
          return response;
        })
      );
  }

  getAll(data: any) {
    const options: HttpOptions = {
      path: PATH.REPORT_GROUP.GET_ALL,
      url: URL_BUS_COMMON,
      params: data,
    };
    return this.httpClient
      .get<ResponseData<ComCfgReportGroupModel[]>>(options)
      .pipe(
        map((response: ResponseData<ComCfgReportGroupModel[]>) => {
          return response;
        })
      );
  }

  find(data: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.REPORT_GROUP.SEARCH,
      url: URL_BUS_COMMON,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<ComCfgReportGroupModel[]>>(options)
      .pipe(
        map((response: ResponseData<ComCfgReportGroupModel[]>) => {
          return response;
        })
      );
  }

  downloadExcel(data: ComCfgReportGroupModel, fileName: string) {
    const options: HttpOptions = {
      path: PATH.REPORT_GROUP.EXPORT_EXCEL + '/' + fileName,
      url: URL_BUS_COMMON,
      responseType: 'blob',
      observe: 'response',
      body: { ...data },
    };
    return this.httpClient.post(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  create(data: ComCfgReportGroupModel) {
    const options: HttpOptions = {
      path: PATH.REPORT_GROUP.CREATE,
      url: URL_BUS_COMMON,
      body: { ...data },
    };
    return this.httpClient.post(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }
  update(data: ComCfgReportGroupModel) {
    const options: HttpOptions = {
      path: PATH.REPORT_GROUP.UPDATE,
      url: URL_BUS_COMMON,
      body: { ...data },
    };
    return this.httpClient.put(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  getInfo(reportGroupCode?: string) {
    const options: HttpOptions = {
      path: PATH.REPORT_GROUP.GET_DETAIL + '/' + reportGroupCode,
      url: URL_BUS_COMMON,
    };
    return this.httpClient
      .get<ResponseData<ComCfgReportGroupModel>>(options)
      .pipe(
        map((response: ResponseData<ComCfgReportGroupModel>) => {
          return response;
        })
      );
  }
  delete(reportGroupCode?: string) {
    const options: HttpOptions = {
      path: PATH.REPORT_GROUP.DELETE + '/' + reportGroupCode,
      url: URL_BUS_COMMON,
    };
    return this.httpClient.delete(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  checkExist(reportGroupCode: string) {
    const options: HttpOptions = {
      path: PATH.REPORT_GROUP.CHECK_EXIST,
      url: URL_BUS_COMMON,
      params: {
        reportGroupCode: reportGroupCode,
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
