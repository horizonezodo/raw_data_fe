import { map } from 'rxjs';
import { Injectable } from '@angular/core';
import {
  HttpOptions,
  PageResponse,
  ResponseData,
  HttpClientService,
} from '@mfe/service-common';
import { EmailLog, EmailLogDetail, EmailLogSearchFilter } from '../../models';
import { PATH, URL_ADMIN } from 'dashboard-constants';

@Injectable({
  providedIn: 'root',
})
export class EmailLogService {
  constructor(private httpClient: HttpClientService) {}

  getAll(filter: EmailLogSearchFilter) {
    const options: HttpOptions = {
      path: PATH.EMAIL_LOG.GET_ALL,
      url: URL_ADMIN,
      body: { ...filter },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<EmailLog[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<EmailLog[]>>) => {
          return response;
        })
      );
  }

  getDetail(id: number) {
    const options: HttpOptions = {
      path: PATH.EMAIL_LOG.GET_DETAIL + '/' + id,
      url: URL_ADMIN,
    };
    return this.httpClient.get<ResponseData<EmailLogDetail>>(options).pipe(
      map((response: ResponseData<EmailLogDetail>) => {
        return response;
      })
    );
  }

  downloadExcel(fileName: string, filter: EmailLogSearchFilter) {
    const options: HttpOptions = {
      path: PATH.EMAIL_LOG.DOWNLOAD_EXCEL + '/' + fileName,
      url: URL_ADMIN,
      responseType: 'blob',
      observe: 'response',
      body: { ...filter },
    };
    return this.httpClient.post(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }
}
