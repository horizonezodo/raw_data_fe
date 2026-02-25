import { Common } from '@/interfaces/common.interface';

import { PATH } from '@/constants/path.constant';
import { URL_FAC } from '@/constants/url.constant';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';
import { HttpParams } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class CommonService {
  private readonly httpClient = inject(HttpClientService);

  getAll(code: string, parentCode?: string) {
    let params = new HttpParams().set('commonTypeCode', code);

    if (parentCode) {
      params = params.set('parentCode', parentCode);
    }

    const options: HttpOptions = {
      path: PATH.COMMON.GET_ALL,
      url: URL_FAC,
      params: params
    };
    return this.httpClient.get<ResponseData<Common[]>>(options).pipe(
      map((response: ResponseData<Common[]>) => {
        return response;
      }),
    );
  }

  getCommonName(commonValue: string) {
    const options: HttpOptions = {
      path: PATH.COMMON.GET_COMMON_NAME,
      url: URL_FAC,
      params: {
        commonValue,
      },
    };
    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      }),
    );
  }

  getList(commonCode: string[]) {
    const options: HttpOptions = {
      path: PATH.COMMON.GET_LIST,
      url: URL_FAC,
      params: {
        commonCode,
      },
    };
    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      }),
    );
  }
}
