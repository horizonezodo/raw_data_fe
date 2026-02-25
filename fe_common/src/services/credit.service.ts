import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { CreditModel } from '@/interfaces/credit.interface';
import { inject, Injectable } from '@angular/core';
import {
  ExportExcelRequest,
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
} from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CreditService {
  private readonly httpClient = inject(HttpClientService);

  search(
    keyword: string,
    pageable: { page: number; size: number; sort?: string }
  ) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_CREDIT_INST.SEARCH,
      url: URL_COMMON,
      params: {
        keyword: keyword,
        page: pageable.page,
        size: pageable.size,
      },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<CreditModel[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<CreditModel[]>>) => {
          return response;
        })
      );
  }

  detail(TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_CREDIT_INST.DETAIL + '/' + TitleCode,
      url: URL_COMMON,
    };
    return this.httpClient
      .get<ResponseData<CreditModel[]>>(options)
      .pipe(
        map((response: ResponseData<CreditModel[]>) => {
          return response;
        })
      );
  }

  create(data: CreditModel) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_CREDIT_INST.CREATE,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<CreditModel[]>>(options)
      .pipe(
        map((response: ResponseData<CreditModel[]>) => {
          return response;
        })
      );
  }

  update(data: CreditModel, TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_CREDIT_INST.UPDATE + '/' + TitleCode,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient
      .put<ResponseData<CreditModel[]>>(options)
      .pipe(
        map((response: ResponseData<CreditModel[]>) => {
          return response;
        })
      );
  }

  delete(TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_CREDIT_INST.DELETE + '/' + TitleCode,
      url: URL_COMMON,
    };
    return this.httpClient
      .delete<ResponseData<CreditModel[]>>(options)
      .pipe(
        map((response: ResponseData<CreditModel[]>) => {
          return response;
        })
      );
  }

  export(data: ExportExcelRequest, fileName: string) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_CREDIT_INST.EXPORT_EXCEL + '/' + fileName,
      url: URL_COMMON,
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
      url: URL_COMMON,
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
