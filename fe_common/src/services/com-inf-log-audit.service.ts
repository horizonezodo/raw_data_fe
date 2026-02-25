import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { ComInfLogAudit } from '@/interfaces/com-inf-log-audit.interface';
import { LogSearchRequest } from '@/interfaces/log-search-request.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ComInfLogAuditService {
  private readonly httpClient = inject(HttpClientService);

  searchAll(params: any, body?: LogSearchRequest) {
    const options: HttpOptions = {
      path: PATH.AUDIT_LOG.SEARCH_ALL,
      url: URL_COMMON,
      body: body,
      params: params,
    };
    return this.httpClient.post<ResponseData<ComInfLogAudit[]>>(options).pipe(
      map((response: ResponseData<ComInfLogAudit[]>) => {
        return response;
      }),
    );
  }

  downloadExcel(body: LogSearchRequest, type: string,fileName:string) {
    const options: HttpOptions = {
      path: PATH.AUDIT_LOG.DOWNLOAD_EXCEL,

      url: URL_COMMON,
      responseType: 'blob',
      observe: 'response',
      body: body,
      params: { type,fileName},
    };
    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

  getDetail(params: any) {
    const options: HttpOptions = {
      path: PATH.AUDIT_LOG.GET_DETAIL,
      url: URL_COMMON,

      params: params,
    };
    return this.httpClient.get<ResponseData<ComInfLogAudit[]>>(options).pipe(
      map((response: ResponseData<ComInfLogAudit[]>) => {
        return response;
      }),
    );
  }
}
