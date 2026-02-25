import { PATH } from '@/constants/path.constants';
import { URL_ZALO } from '@/constants/url.constant';
import { ZOA, ZOASearch } from '@/interfaces/ZOA.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData, PageResponse, SearchFilter } from '@epas/core';
import { map } from 'rxjs';

interface ResOA<T> {
  code: number;
  data: T;
  message: string;
  timestamp: string;
}

@Injectable({
  providedIn: 'root'
})
export class ZOAService {

  private httpClient = inject(HttpClientService);

  getLinkOA(organizationId: string) {
    const options: HttpOptions = {
      path: PATH.ZOA.GET_LINK_OA,
      url: URL_ZALO,
      body: { "maDvi": organizationId }
    };

    return this.httpClient.post<ResOA<any>>(options).pipe(
      map((response: ResOA<any>) => {
        return response;
      })
    );
  }

  findAll(data?: any) {
    const options: HttpOptions = {
      path: PATH.ZOA.SEARCH_ALL,
      url: URL_ZALO,
      body: { ...data }
    };
    return this.httpClient.post<ResponseData<PageResponse<ZOA[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<ZOA[]>>) => {
        return response;
      })
    );
  };

  searchAll(data?: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.ZOA.SEARCH_ALL,
      url: URL_ZALO,
      body: { ...data }
    };
    return this.httpClient.post<ResponseData<PageResponse<ZOA[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<ZOA[]>>) => {
        return response;
      })
    );
  };

  delete(maZOA: string) {
    const options: HttpOptions = {
      path: PATH.ZOA.DELETE + '/' + maZOA,
      url: URL_ZALO
    };
    return this.httpClient.delete<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  downloadExcel(data: ZOASearch, fileName: string) {
    const options: HttpOptions = {
      path: PATH.ZOA.DOWNLOAD_EXCEL + '/' + fileName,
      url: URL_ZALO,
      responseType: "blob",
      observe: 'response',
      body: { ...data }
    };
    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  getAllDvi() {
    const options: HttpOptions = {
      path: PATH.ZOA.LIST_TEN_DVI,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }
}
