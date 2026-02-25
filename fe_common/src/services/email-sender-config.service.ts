import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { EmailSenderConfig, ListBranch } from '@/interfaces/email-sender-config.interface';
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
export class EmailSenderConfigService {
  private readonly httpClient = inject(HttpClientService);

  listBranch() {
    const options: HttpOptions = {
      path: PATH.EMAIL_SENDER_CONFIG.LIST_BRANCH,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<ListBranch[]>>(options).pipe(
      map((response: ResponseData<ListBranch[]>) => {
        return response;
      })
    );
  }

  getAll(data?: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.EMAIL_SENDER_CONFIG.GET_ALL,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<EmailSenderConfig[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<EmailSenderConfig[]>>) => {
          return response;
        })
      );
  }

  getDetail(id: number) {
    const options: HttpOptions = {
      path: PATH.EMAIL_SENDER_CONFIG.GET_DETAIL + '/' + id,
      url: URL_COMMON,
      body: {},
    };
    return this.httpClient.get<ResponseData<EmailSenderConfig>>(options).pipe(
      map((response: ResponseData<EmailSenderConfig>) => {
        return response;
      })
    );
  }

  create(data: EmailSenderConfig) {
    const options: HttpOptions = {
      path: PATH.EMAIL_SENDER_CONFIG.CREATE,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<EmailSenderConfig>>(options).pipe(
      map((response: ResponseData<EmailSenderConfig>) => {
        return response;
      })
    );
  }

  update(id: number, data: EmailSenderConfig) {
    const options: HttpOptions = {
      path: PATH.EMAIL_SENDER_CONFIG.UPDATE + '/' + id,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.put<ResponseData<EmailSenderConfig>>(options).pipe(
      map((response: ResponseData<EmailSenderConfig>) => {
        return response;
      })
    );
  }

  delete(id: number) {
    const options: HttpOptions = {
      path: PATH.EMAIL_SENDER_CONFIG.DELETE + '/' + id,
      url: URL_COMMON,
    };
    return this.httpClient
      .delete<ResponseData<EmailSenderConfig>>(options)
      .pipe(
        map((response: ResponseData<EmailSenderConfig>) => {
          return response;
        })
      );
  }

  downloadExcel(fileName: string, data?: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.EMAIL_SENDER_CONFIG.DOWNLOAD_EXCEL + '/' + fileName,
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
