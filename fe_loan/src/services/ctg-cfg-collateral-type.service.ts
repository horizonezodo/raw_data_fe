import { inject, Injectable } from '@angular/core';



import { map } from 'rxjs';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { PATH } from '@/constants/path.constants';
import { URL_LOAN } from '@/constants/url.constants';
import { CtgCfgCollateralType, CtgCfgCollateralTypeResponse } from '@/interfaces/ctg-cfg-collateral-type.interface';

@Injectable({
  providedIn: 'root',
})
export class CtgCfgCollateralTypeService {
  private readonly httpClient = inject(HttpClientService);


  findOne(id: number) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_COLLATERAL_TYPE.GET_DETAIL + '/' + id,
      url: URL_LOAN,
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
      url: URL_LOAN,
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
      url: URL_LOAN,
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
      url: URL_LOAN,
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
      url: URL_LOAN,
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
      url: URL_LOAN,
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
      url: URL_LOAN,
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
