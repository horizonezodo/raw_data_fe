import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { ComInfLogActivity } from '@/interfaces/com-inf-log-activity.interface';
import { LogSearchRequest } from '@/interfaces/log-search-request.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ComInfLogActivityService {
  private readonly httpClient = inject(HttpClientService);

  searchAll(params: any, body?: LogSearchRequest) {
    const options: HttpOptions = {
      path: PATH.ACTIVITY_LOG.SEARCH_ALL,
      url: URL_COMMON,
      body: body,
      params: params,
    };
    return this.httpClient.post<ResponseData<ComInfLogActivity[]>>(options).pipe(
      map((response: ResponseData<ComInfLogActivity[]>) => {
        return response;
      }),
    );
  }

  downloadExcel(body: LogSearchRequest,type:string,fileName:string) {
    const options: HttpOptions = {
      path: PATH.ACTIVITY_LOG.DOWNLOAD_EXCEL,

      url: URL_COMMON,
      responseType: 'blob',
      observe: 'response',
      body: body,
      params:{type,fileName}
    };
    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }
}
