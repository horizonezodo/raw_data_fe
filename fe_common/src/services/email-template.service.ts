import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { EmailTemplateModel } from '@/interfaces/email-template.interface';
import { inject, Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
  SearchFilter,
} from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EmailTemplateService {
  private readonly httpClient = inject(HttpClientService);

  getAll(data?: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.EMAIL_TEMPLATE.GET_ALL,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<EmailTemplateModel[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<EmailTemplateModel[]>>) => {
          return response;
        })
      );
  }

  getDetail(mailTemplateCode: string) {
    const options: HttpOptions = {
      path: PATH.EMAIL_TEMPLATE.GET_DETAIL + '/' + mailTemplateCode,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<EmailTemplateModel>>(options).pipe(
      map((response: ResponseData<EmailTemplateModel>) => {
        return response;
      })
    );
  }

  create(data: EmailTemplateModel) {
    const options: HttpOptions = {
      path: PATH.EMAIL_TEMPLATE.CREATE,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<EmailTemplateModel>>(options).pipe(
      map((response: ResponseData<EmailTemplateModel>) => {
        return response;
      })
    );
  }

  update(mailTemplateCode: string, data: EmailTemplateModel) {
    const options: HttpOptions = {
      path: PATH.EMAIL_TEMPLATE.UPDATE + '/' + mailTemplateCode,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.put<ResponseData<EmailTemplateModel>>(options).pipe(
      map((response: ResponseData<EmailTemplateModel>) => {
        return response;
      })
    );
  }

  delete(mailTemplateCode: string) {
    const options: HttpOptions = {
      path: PATH.EMAIL_TEMPLATE.DELETE + '/' + mailTemplateCode,
      url: URL_COMMON,
    };
    return this.httpClient
      .delete<ResponseData<EmailTemplateModel>>(options)
      .pipe(
        map((response: ResponseData<EmailTemplateModel>) => {
          return response;
        })
      );
  }

  downloadExcel(fileName: string, data?: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.EMAIL_TEMPLATE.DOWNLOAD_EXCEL + '/' + fileName,
      url: URL_COMMON,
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
