import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageableRequest,
  ResponseData,
  SearchFilter,
} from '@mfe/service-common';
import { PATH, URL_ADMIN } from 'dashboard-constants';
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
      url: URL_ADMIN,
    };
    return this.httpClient
      .get<ResponseData<ComCfgReportGroupModel[]>>(options)
      .pipe(
        map((response: ResponseData<ComCfgReportGroupModel[]>) => {
          return response;
        })
      );
  }

  getAll(data: PageableRequest) {
    const options: HttpOptions = {
      path: PATH.REPORT_GROUP.GET_ALL,
      url: URL_ADMIN,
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

  find(data: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.REPORT_GROUP.SEARCH,
      url: URL_ADMIN,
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
      url: URL_ADMIN,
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
      url: URL_ADMIN,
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
      url: URL_ADMIN,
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
      url: URL_ADMIN,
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
      url: URL_ADMIN,
    };
    return this.httpClient.delete(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }
}
