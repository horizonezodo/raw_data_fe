import { PATH } from '@/constants/path.constants';
import { URL_ZALO } from '@/constants/url.constant';
import { ZaloAppSearch, ZaloApp } from '@/interfaces/zalo-app.interface';
import { Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData, PageResponse, SearchFilter } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ZaloAppService {
  constructor(private httpClient: HttpClientService) { }

  findAll(data?: ZaloAppSearch) {
    const options: HttpOptions = {
      path: PATH.ZALO_APP.SEARCH_ALL,
      url: URL_ZALO,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<ZaloApp[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<ZaloApp[]>>) => {
          return response;
        })
      );
  }

  searchAll(data?: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.ZALO_APP.SEARCH_ALL,
      url: URL_ZALO,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<ZaloApp[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<ZaloApp[]>>) => {
          return response;
        })
      );
  }

  getDetail(appID: string) {
    const options: HttpOptions = {
      path: PATH.ZALO_APP.GET_DETAIL + '/' + appID,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<ZaloApp>>(options).pipe(
      map((response: ResponseData<ZaloApp>) => {
        return response;
      })
    );
  }

  create(data: ZaloApp) {
    const options: HttpOptions = {
      path: PATH.ZALO_APP.CREATE,
      url: URL_ZALO,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<ZaloApp>>(options).pipe(
      map((response: ResponseData<ZaloApp>) => {
        return response;
      })
    );
  }

  update(appID: string, data: ZaloApp) {
    const options: HttpOptions = {
      path: PATH.ZALO_APP.UPDATE + '/' + appID,
      url: URL_ZALO,
      body: { ...data },
    };
    return this.httpClient.put<ResponseData<ZaloApp>>(options).pipe(
      map((response: ResponseData<ZaloApp>) => {
        return response;
      })
    );
  }

  delete(appID: string) {
    const options: HttpOptions = {
      path: PATH.ZALO_APP.DELETE + '/' + appID,
      url: URL_ZALO,
    };
    return this.httpClient.delete<ResponseData<{}>>(options).pipe(
      map((response: ResponseData<{}>) => {
        return response;
      })
    );
  }

  downloadExcel(data: ZaloAppSearch, fileName: string) {
    const options: HttpOptions = {
      path: PATH.ZALO_APP.DOWNLOAD_EXCEL + '/' + fileName,
      url: URL_ZALO,
      responseType: 'blob',
      observe: 'response',
      body: { ...data },
    };
    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }
}
