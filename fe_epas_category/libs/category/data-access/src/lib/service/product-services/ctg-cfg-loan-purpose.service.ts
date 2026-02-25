import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
} from '@mfe/service-common';
import { PATH, URL_CATEGORY } from 'category-constants';

import { map } from 'rxjs';
import { CtgCfgLoanPurpose, CtgCfgLoanPurposeResponse } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class CtgCfgLoanPurposeService {
  constructor(private httpClient: HttpClientService) {}

  findOne(id: number) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_LOAN_PURPOSE.GET_DETAIL + '/' + id,
      url: URL_CATEGORY,
    };
    return this.httpClient.get<ResponseData<CtgCfgLoanPurpose>>(options).pipe(
      map((response: ResponseData<CtgCfgLoanPurpose>) => {
        return response;
      })
    );
  }

  create(data: CtgCfgLoanPurpose) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_LOAN_PURPOSE.CREATE,
      url: URL_CATEGORY,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  update(id: number, data: CtgCfgLoanPurpose) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_LOAN_PURPOSE.UPDATE + '/' + id,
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
      path: PATH.CTG_CFG_LOAN_PURPOSE.DELETE + '/' + id,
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
      path: PATH.CTG_CFG_LOAN_PURPOSE.EXPORT_EXCEL,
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
      path: PATH.CTG_CFG_LOAN_PURPOSE.SEARCH,
      url: URL_CATEGORY,
      params: { ...data },
    };
    return this.httpClient
      .get<ResponseData<PageResponse<CtgCfgLoanPurposeResponse[]>>>(options)
      .pipe(
        map(
          (
            response: ResponseData<PageResponse<CtgCfgLoanPurposeResponse[]>>
          ) => {
            return response;
          }
        )
      );
  }

  checkExist(purposeCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_LOAN_PURPOSE.CHECK_EXIST,
      url: URL_CATEGORY,
      params: {
        purposeCode: purposeCode,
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
