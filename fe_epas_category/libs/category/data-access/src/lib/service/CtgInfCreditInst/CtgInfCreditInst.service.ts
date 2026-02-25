import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
} from '@mfe/service-common';
import { PATH, URL_CATEGORY } from 'category-constants';
import { CtgInfCreditInstModel } from '../../models';
import { map } from 'rxjs';
import { ExportExcelDTO } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class CtgInfCreditInstService {
  constructor(private httpClient: HttpClientService) {}

  search(
    keyword: string,
    pageable: { page: number; size: number; sort?: string }
  ) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_CREDIT_INST.SEARCH,
      url: URL_CATEGORY,
      params: {
        keyword: keyword,
        page: pageable.page,
        size: pageable.size,
      },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<CtgInfCreditInstModel[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<CtgInfCreditInstModel[]>>) => {
          return response;
        })
      );
  }

  detail(TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_CREDIT_INST.DETAIL + '/' + TitleCode,
      url: URL_CATEGORY,
    };
    return this.httpClient
      .get<ResponseData<CtgInfCreditInstModel[]>>(options)
      .pipe(
        map((response: ResponseData<CtgInfCreditInstModel[]>) => {
          return response;
        })
      );
  }

  create(data: CtgInfCreditInstModel) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_CREDIT_INST.CREATE,
      url: URL_CATEGORY,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<CtgInfCreditInstModel[]>>(options)
      .pipe(
        map((response: ResponseData<CtgInfCreditInstModel[]>) => {
          return response;
        })
      );
  }

  update(data: CtgInfCreditInstModel, TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_CREDIT_INST.UPDATE + '/' + TitleCode,
      url: URL_CATEGORY,
      body: { ...data },
    };
    return this.httpClient
      .put<ResponseData<CtgInfCreditInstModel[]>>(options)
      .pipe(
        map((response: ResponseData<CtgInfCreditInstModel[]>) => {
          return response;
        })
      );
  }

  delete(TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_CREDIT_INST.DELETE + '/' + TitleCode,
      url: URL_CATEGORY,
    };
    return this.httpClient
      .delete<ResponseData<CtgInfCreditInstModel[]>>(options)
      .pipe(
        map((response: ResponseData<CtgInfCreditInstModel[]>) => {
          return response;
        })
      );
  }

  export(data: ExportExcelDTO) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_CREDIT_INST.EXPORT_EXCEL,
      url: URL_CATEGORY,
      responseType: 'blob',
      observe: 'response',
      body: { ...data },
    };
    return this.httpClient.post(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  checkExist(creditInstCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_CREDIT_INST.CHECK_EXIST,
      url: URL_CATEGORY,
      params: {
        creditInstCode: creditInstCode,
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
