import { PATH } from '@/constants/path.constant';
import { URL_FAC } from '@/constants/url.constant';
import { CtgCfgAccClass } from '@/interfaces/ctg-cfg-acc-class.interface';

import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CtgCfgAccClassService {
  private readonly httpClient = inject(HttpClientService);

  searchAll(params: any) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_ACC_CLASS.SEARCH_ALL,
      url: URL_FAC,
      params: params,
    };
    return this.httpClient.get<ResponseData<PageResponse<CtgCfgAccClass[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<CtgCfgAccClass[]>>) => {
        return response;
      }),
    );
  }

  downloadExcel(params: any) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_ACC_CLASS.DOWNLOAD_EXCEL,

      url: URL_FAC,
      responseType: 'blob',
      observe: 'response',
      params: params,
    };
    return this.httpClient.get<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

  create(data: CtgCfgAccClass) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_ACC_CLASS.CREATE,
      url: URL_FAC,
      body: { ...data },
    };
    return this.httpClient.post<string>(options).pipe(
      map((response: string) => {
        return response;
      }),
    );
  }

  update(id: number, data: CtgCfgAccClass) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_ACC_CLASS.UPDATE + '/' + id,
      url: URL_FAC,
      body: { ...data },
    };
    return this.httpClient.put<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

  getDetail(id: number) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_ACC_CLASS.GET_DETAIL + '/' + id,
      url: URL_FAC,
    };
    return this.httpClient.get<CtgCfgAccClass>(options).pipe(
      map((response: CtgCfgAccClass) => {
        return response;
      }),
    );
  }
  delete(id: number) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_ACC_CLASS.DELETE + '/' + id,
      url: URL_FAC,
    };
    return this.httpClient.delete<void>(options).pipe(
      map((response: void) => {
        return response;
      }),
    );
  }
  checkExist(accClassCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_ACC_CLASS.CHECK_EXIST,
      url: URL_FAC,
      params: { accClassCode },
    };
    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((res: ResponseData<boolean>) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      }),
    );
  }

  getAccClassByAccSideType(accSideType: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_ACC_CLASS.GET_BY_ACC_SIDE_TYPE,
      url: URL_FAC,
      params: {
        accSideType: accSideType,
      }
    };
    return this.httpClient.get<ResponseData<CtgCfgAccClass[]>>(options).pipe(
      map((response: ResponseData<CtgCfgAccClass[]>) => {
        return response;
      }),
    );
  }

  getAll() {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_ACC_CLASS.GET_LIST,
      url: URL_FAC,
    };
    return this.httpClient.get<ResponseData<CtgCfgAccClass[]>>(options).pipe(
      map((response: ResponseData<CtgCfgAccClass[]>) => {
        return response;
      }),
    );
  }
}
