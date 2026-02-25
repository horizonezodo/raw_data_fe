import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { ComCfgRule } from '@/interfaces/com-cfg-rule.interface';
import { PATH } from '@/constants/path.constant';
import { URL_BPM } from '@/constants/url.constant';

@Injectable({
  providedIn: 'root',
})
export class ComCfgRuleService {
  private readonly httpClient = inject(HttpClientService);
  findOne(id: string) {
    const options: HttpOptions = {
      path: PATH.RULE.GET_ONE + '/' + id,
      url: URL_BPM,
    };
    return this.httpClient.get<ResponseData<ComCfgRule>>(options).pipe(
      map((response: ResponseData<ComCfgRule>) => {
        return response;
      }),
    );
  }

  create(data: ComCfgRule) {
    const options: HttpOptions = {
      path: PATH.RULE.CREATE,
      url: URL_BPM,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<ComCfgRule>>(options).pipe(
      map((response: ResponseData<ComCfgRule>) => {
        return response;
      }),
    );
  }

  updateUserFromRule(id: string, data: ComCfgRule) {
    const options: HttpOptions = {
      path: PATH.RULE.UPDATE_USER_FROM_RULE + '/' + id,
      url: URL_BPM,
      body: { ...data },
    };
    return this.httpClient.put<ResponseData<ComCfgRule>>(options).pipe(
      map((response: ResponseData<ComCfgRule>) => {
        return response;
      }),
    );
  }

  downloadExcel(data: ComCfgRule, fileName: string) {
    const options: HttpOptions = {
      path: PATH.RULE.EXPORT_EXCEL + '/' + fileName,
      url: URL_BPM,
      responseType: 'blob' as 'json',
      observe: 'response',
      body: { ...data },
    };
    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

  searchAll(data?: any) {
    const options: HttpOptions = {
      path: PATH.RULE.SEARCH,
      url: URL_BPM,
      params: {
        keyword: data.keyword,
        page: data.page ?? 0,
        size: data.size ?? 10,
        sort: `${data.sortBy ?? 'id'},${data.sortDirection ?? 'asc'}`,
      },
    };
    return this.httpClient.get<ResponseData<PageResponse<ComCfgRule[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<ComCfgRule[]>>) => {
        return response;
      }),
    );
  }

  delete(id: string) {
    const options: HttpOptions = {
      path: PATH.RULE.DELETE_RULE + '/' + id,
      url: URL_BPM,
    };
    return this.httpClient.delete<ResponseData<ComCfgRule>>(options).pipe(
      map((response: ResponseData<ComCfgRule>) => {
        return response;
      }),
    );
  }
}
