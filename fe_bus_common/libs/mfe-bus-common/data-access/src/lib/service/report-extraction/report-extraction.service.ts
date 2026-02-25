import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import {
  HttpOptions,
  ResponseData,
  HttpClientService,
} from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import {
  ReportGroup,
  ReportParamConfig,
  ReportExportRequest,
} from '../../models';

@Injectable({
  providedIn: 'root',
})
export class ReportExtractionService {
  constructor(private httpClient: HttpClientService) {}

  getReportGroup() {
    const options: HttpOptions = {
      path: PATH.REPORT_EXTRACTION.GET_REPORT_GROUP,
      url: URL_BUS_COMMON,
    };
    return this.httpClient.get<ResponseData<ReportGroup[]>>(options).pipe(
      map((response: ResponseData<ReportGroup[]>) => {
        return response;
      })
    );
  }

  getParameterBinding(reportCode: string) {
    const options: HttpOptions = {
      path: PATH.REPORT_EXTRACTION.GET_PARAMETER_BINDING + '/' + reportCode,
      url: URL_BUS_COMMON,
    };
    return this.httpClient.get<ResponseData<ReportParamConfig[]>>(options).pipe(
      map((response: ResponseData<ReportParamConfig[]>) => {
        return response;
      })
    );
  }

  getExportFile(data: ReportExportRequest) {
    const options: HttpOptions = {
      path: PATH.REPORT_EXTRACTION.CORE,
      url: URL_BUS_COMMON,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  getExportFileAsBlob(data: ReportExportRequest): Observable<Blob> {
    const options: HttpOptions = {
      path: PATH.REPORT_EXTRACTION.CORE,
      url: URL_BUS_COMMON,
      body: { ...data },
      responseType: 'blob'
    };
    return this.httpClient.post(options) as Observable<Blob>;
  }
}
