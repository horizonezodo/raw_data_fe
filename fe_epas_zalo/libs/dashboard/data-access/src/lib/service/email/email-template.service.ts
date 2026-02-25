import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import {
  HttpOptions,
  PageResponse,
  ResponseData,
  HttpClientService,
  SearchFilter,
} from '@mfe/service-common';
import { PATH, URL_ADMIN } from 'dashboard-constants';
import { EmailTemplate } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class EmailTemplateService {
  constructor(private httpClient: HttpClientService) {}

  getAll(data?: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.EMAIL_TEMPLATE.GET_ALL,
      url: URL_ADMIN,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<EmailTemplate[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<EmailTemplate[]>>) => {
          return response;
        })
      );
  }

  getDetail(mailTemplateCode: string) {
    const options: HttpOptions = {
      path: PATH.EMAIL_TEMPLATE.GET_DETAIL + '/' + mailTemplateCode,
      url: URL_ADMIN,
    };
    return this.httpClient.get<ResponseData<EmailTemplate>>(options).pipe(
      map((response: ResponseData<EmailTemplate>) => {
        return response;
      })
    );
  }

  create(data: EmailTemplate) {
    const options: HttpOptions = {
      path: PATH.EMAIL_TEMPLATE.CREATE,
      url: URL_ADMIN,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<EmailTemplate>>(options).pipe(
      map((response: ResponseData<EmailTemplate>) => {
        return response;
      })
    );
  }

  update(mailTemplateCode: string, data: EmailTemplate) {
    const options: HttpOptions = {
      path: PATH.EMAIL_TEMPLATE.UPDATE + '/' + mailTemplateCode,
      url: URL_ADMIN,
      body: { ...data },
    };
    return this.httpClient.put<ResponseData<EmailTemplate>>(options).pipe(
      map((response: ResponseData<EmailTemplate>) => {
        return response;
      })
    );
  }

  delete(mailTemplateCode: string) {
    const options: HttpOptions = {
      path: PATH.EMAIL_TEMPLATE.DELETE + '/' + mailTemplateCode,
      url: URL_ADMIN,
    };
    return this.httpClient.delete<ResponseData<EmailTemplate>>(options).pipe(
      map((response: ResponseData<EmailTemplate>) => {
        return response;
      })
    );
  }

  downloadExcel(fileName: string, data?: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.EMAIL_TEMPLATE.DOWNLOAD_EXCEL + '/' + fileName,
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
}
