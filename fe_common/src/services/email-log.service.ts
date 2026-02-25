import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { EmailLog, EmailLogDetail, EmailLogSearchFilter } from '@/interfaces/email-log.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EmailLogService {
  private readonly httpClient = inject(HttpClientService);

  getAll(filter: EmailLogSearchFilter) {
    const options: HttpOptions = {
      path: PATH.EMAIL_LOG.GET_ALL,
      url: URL_COMMON,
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
      url: URL_COMMON,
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
      url: URL_COMMON,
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
