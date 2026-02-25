import { inject, Injectable } from '@angular/core';


import { map } from 'rxjs';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { CtgInfEconomicType, CtgInfEconomicTypeResponse } from '@/interfaces/ctg-inf-economic-type.interface';
import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';


@Injectable({
  providedIn: 'root',
})
export class CtgInfEconomicTypeService {
  private readonly httpClient = inject(HttpClientService);


  findOne(id: number) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_ECONOMIC_TYPE.GET_DETAIL + '/' + id,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<CtgInfEconomicType>>(options).pipe(
      map((response: ResponseData<CtgInfEconomicType>) => {
        return response;
      })
    );
  }

  create(data: CtgInfEconomicType) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_ECONOMIC_TYPE.CREATE,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  update(id: number, data: CtgInfEconomicType) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_ECONOMIC_TYPE.UPDATE + '/' + id,
      url: URL_COMMON,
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
      path: PATH.CTG_INF_ECONOMIC_TYPE.DELETE + '/' + id,
      url: URL_COMMON,
    };
    return this.httpClient.delete<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  downloadExcel(filter: string, labels: string[]) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_ECONOMIC_TYPE.EXPORT_EXCEL,
      url: URL_COMMON,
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
      path: PATH.CTG_INF_ECONOMIC_TYPE.SEARCH,
      url: URL_COMMON,
      params: { ...data },
    };
    return this.httpClient
      .get<ResponseData<PageResponse<CtgInfEconomicTypeResponse[]>>>(options)
      .pipe(
        map(
          (
            response: ResponseData<PageResponse<CtgInfEconomicTypeResponse[]>>
          ) => {
            return response;
          }
        )
      );
  }

  checkExist(economicTypeCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_ECONOMIC_TYPE.CHECK_EXIST,
      url: URL_COMMON,
      params: {
        economicTypeCode: economicTypeCode,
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
