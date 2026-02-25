import { PATH } from '@/constants/path.constants';
import { URL_LOAN } from '@/constants/url.constants';
import { CtgCfgInterestRateDtlModel } from '@/interfaces/ctg-cfg-interest-rate-dtl.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';

import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CtgCfgInterestRateDtlService {
  private readonly httpClient = inject(HttpClientService);

  create(data: CtgCfgInterestRateDtlModel[]) {
    console.log(data);
    const options: HttpOptions = {
      path: PATH.CTG_CFG_INTEREST_RATE_DTL.CREATE,
      url: URL_LOAN,
      body: [...data],
    };
    console.log('option truyền: ', options);

    return this.httpClient.post<string>(options).pipe(
      map((response: string) => {
        return response;
      }),
    );
  }

  update(data: CtgCfgInterestRateDtlModel[]) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_INTEREST_RATE_DTL.UPDATE,
      url: URL_LOAN,
      body: [...data],
    };
    return this.httpClient.put<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

  getDetail(data: any) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_INTEREST_RATE_DTL.GET_DETAIL,
      url: URL_LOAN,
      params: data,
    };
    return this.httpClient
      .get<ResponseData<PageResponse<CtgCfgInterestRateDtlModel[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<CtgCfgInterestRateDtlModel[]>>) => {
          return response;
        }),
      );
  }
  delete(interestCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_INTEREST_RATE_DTL.DELETE,
      url: URL_LOAN,
      params: { interestCode: interestCode },
    };
    return this.httpClient.delete<void>(options).pipe(
      map((response: void) => {
        return response;
      }),
    );
  }
  deleteById(id: number) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_INTEREST_RATE_DTL.DELETE_BY_ID,
      url: URL_LOAN,
      params: { id: id },
    };
    return this.httpClient.delete<void>(options).pipe(
      map((response: void) => {
        return response;
      }),
    );
  }

  getAll(data: any) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_INTEREST_RATE_DTL.GET_ALL,
      url: URL_LOAN,
      params: data,
    };
    return this.httpClient.get<ResponseData<CtgCfgInterestRateDtlModel[]>>(options).pipe(
      map((response: ResponseData<CtgCfgInterestRateDtlModel[]>) => {
        return response;
      }),
    );
  }
}
