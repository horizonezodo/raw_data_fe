import { PATH } from '@/constants/path.constant';
import { URL_FAC } from '@/constants/url.constant';
import { FacCfgAccCoaMap } from '@/interfaces/acc-class-coa-map.interface';

import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FacCfgAccClassCoaMapService {
  private readonly httpClient = inject(HttpClientService);

  searchAll(params: any) {
    const options: HttpOptions = {
      path: PATH.FAC_CFG_ACC_COA_MAP.SEARCH_ALL,
      url: URL_FAC,
      params: params,
    };
    return this.httpClient.get<ResponseData<PageResponse<FacCfgAccCoaMap>>>(options).pipe(
      map((response: ResponseData<PageResponse<FacCfgAccCoaMap>>) => {
        return response;
      }),
    );
  }

  create(data: FacCfgAccCoaMap[]) {
    const options: HttpOptions = {
      path: PATH.FAC_CFG_ACC_COA_MAP.CREATE,
      url: URL_FAC,
      body: data,
    };
    return this.httpClient.post<ResponseData<string>>(options).pipe(
      map((response: ResponseData<string>) => {
        return response;
      }),
    );
  }

  update(data: FacCfgAccCoaMap[],accClassCode:string) {
    const options: HttpOptions = {
      path: PATH.FAC_CFG_ACC_COA_MAP.UPDATE,
      url: URL_FAC,
      body: data,
      params:{accClassCode}
    };
    return this.httpClient.put<ResponseData<string>>(options).pipe(
      map((response: ResponseData<string>) => {
        return response;
      }),
    );
  }

   getByOrgAndAccClassCode(orgCode:string,accClassCode:string) {
    const options: HttpOptions = {
      path: PATH.FAC_CFG_ACC_COA_MAP.GET_BY_ORG_AND_ACC_CLASS_CODE,
      url: URL_FAC,
      params:{orgCode,accClassCode}
    };
    return this.httpClient.get<ResponseData<FacCfgAccCoaMap>>(options).pipe(
      map((response: ResponseData<FacCfgAccCoaMap>) => {
        return response;
      }),
    );
  }

   delete(accClassCode:string) {
    const options: HttpOptions = {
      path: PATH.FAC_CFG_ACC_COA_MAP.DELETE,
      url: URL_FAC,
      params:{accClassCode}
    };
    return this.httpClient.delete<ResponseData<void>>(options).pipe(
      map((response: ResponseData<void>) => {
        return response;
      }),
    );
  }
}
