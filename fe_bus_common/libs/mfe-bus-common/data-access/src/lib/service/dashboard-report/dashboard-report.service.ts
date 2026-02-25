import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import {
  HttpClientService,
  HttpOptions,
  ResponseData,
} from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import { DashboardReport, ReportItem } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class DashboardReportService {
  constructor(private httpClient: HttpClientService) {}

  findAll() {
    const options: HttpOptions = {
      path: PATH.REPORT.DASHBOARD_REPORT,
      url: URL_BUS_COMMON,
    };
    return this.httpClient.get<ResponseData<ReportItem[]>>(options).pipe(
      map((response: ResponseData<ReportItem[]>) => {
        return response;
      })
    );
  }

  getByReportCode(reportCode: string) {
    const options: HttpOptions = {
      path: PATH.REPORT.EXPORT,
      url: URL_BUS_COMMON,
      body: { reportCode },
    };
    return this.httpClient
      .post<ResponseData<DashboardReport>>(options)
      .pipe(map((response: ResponseData<DashboardReport>) => response));
  }
}
