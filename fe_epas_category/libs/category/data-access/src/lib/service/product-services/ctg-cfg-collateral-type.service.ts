import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
} from '@mfe/service-common';
import { PATH, URL_CATEGORY } from 'category-constants';

import {
  CtgCfgCollateralType,
  CtgCfgCollateralTypeResponse,
} from 'category-data-access';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CtgCfgCollateralTypeService {
  constructor(private httpClient: HttpClientService) {}

  findOne(id: number) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_COLLATERAL_TYPE.GET_DETAIL + '/' + id,
      url: URL_CATEGORY,
    };
    return this.httpClient
      .get<ResponseData<CtgCfgCollateralType>>(options)
      .pipe(
        map((response: ResponseData<CtgCfgCollateralType>) => {
          return response;
        })
      );
  }

  create(data: CtgCfgCollateralType) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_COLLATERAL_TYPE.CREATE,
      url: URL_CATEGORY,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  update(id: number, data: CtgCfgCollateralType) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_COLLATERAL_TYPE.UPDATE + '/' + id,
      url: URL_CATEGORY,
      body: { ...data },
    };
    return this.httpClient.put<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  delete(id: number) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_COLLATERAL_TYPE.DELETE + '/' + id,
      url: URL_CATEGORY,
    };
    return this.httpClient.delete<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  downloadExcel(filter: string, labels: string[]) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_COLLATERAL_TYPE.EXPORT_EXCEL,
      url: URL_CATEGORY,
      responseType: 'blob',
      observe: 'response',
      params: {
        filter,
        labels,
      },
    };
    return this.httpClient.get<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  searchAll(data?: any) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_COLLATERAL_TYPE.SEARCH,
      url: URL_CATEGORY,
      params: {
        ...data,
      },
    };
    return this.httpClient
      .get<ResponseData<PageResponse<CtgCfgCollateralTypeResponse[]>>>(options)
      .pipe(
        map(
          (
            response: ResponseData<PageResponse<CtgCfgCollateralTypeResponse[]>>
          ) => {
            return response;
          }
        )
      );
  }

  checkExist(collateralTypeCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_COLLATERAL_TYPE.CHECK_EXIST,
      url: URL_CATEGORY,
      params: {
        collateralTypeCode: collateralTypeCode,
      },
    };
    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((res: ResponseData<boolean>) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      })
    );
  }
}
