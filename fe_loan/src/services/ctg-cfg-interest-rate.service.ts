import { PATH } from '@/constants/path.constants';
import { URL_LOAN } from '@/constants/url.constants';
import { CtgCfgInterestRateModel } from '@/interfaces/ctg-cfg-interest-rate.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';

import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CtgCfgInterestRateService {
  private readonly httpClient = inject(HttpClientService);

  searchAll(data: any) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_INTEREST_RATE.SEARCH,
      url: URL_LOAN,
      params: data,
    };
    return this.httpClient.get<ResponseData<CtgCfgInterestRateModel[]>>(options).pipe(
      map((response: ResponseData<CtgCfgInterestRateModel[]>) => {
        return response;
      }),
    );
  }

  downloadExcel(keyword: string, fileName: string, labels: string[]) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_INTEREST_RATE.EXPORT_EXCEL + '/' + fileName + '?keyword=' + keyword,
      url: URL_LOAN,
      responseType: 'blob',
      observe: 'response',
      body: labels,
    };
    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

  create(data: CtgCfgInterestRateModel) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_INTEREST_RATE.CREATE,
      url: URL_LOAN,
      body: data,
    };
    return this.httpClient.post<string>(options).pipe(
      map((response: string) => {
        return response;
      }),
    );
  }
  update(data: CtgCfgInterestRateModel) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_INTEREST_RATE.UPDATE,
      url: URL_LOAN,
      body: { ...data },
    };
    return this.httpClient.put<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

  getDetail(interestCode?: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_INTEREST_RATE.GET_DETAIL,
      url: URL_LOAN,
      params: { interestCode: interestCode },
    };
    return this.httpClient.get<CtgCfgInterestRateModel>(options).pipe(
      map((response: CtgCfgInterestRateModel) => {
        return response;
      }),
    );
  }
  delete(interestCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_INTEREST_RATE.DELETE,
      url: URL_LOAN,
      params: { interestCode: interestCode },
    };
    return this.httpClient.delete<void>(options).pipe(
      map((response: void) => {
        return response;
      }),
    );
  }

  checkExist(interestCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_INTEREST_RATE.CHECK_EXIST,
      url: URL_LOAN,
      params: {
        interestCode: interestCode,
      },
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
}
