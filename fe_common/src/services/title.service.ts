import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { TitleModel } from '@/interfaces/title.interface';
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
export class TitleService {
  private readonly httpClient = inject(HttpClientService);

  search(
    keyword: string,
    pageable: { page: number; size: number; sort?: string }
  ) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_TITLE.SEARCH,
      url: URL_COMMON,
      params: {
        keyword: keyword,
        page: pageable.page,
        size: pageable.size,
      },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<TitleModel[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<TitleModel[]>>) => {
          return response;
        })
      );
  }

  getDetail(TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_TITLE.DETAIL + '/' + TitleCode,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<TitleModel[]>>(options).pipe(
      map((response: ResponseData<TitleModel[]>) => {
        return response;
      })
    );
  }

  create(data: TitleModel) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_TITLE.CREATE,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<TitleModel[]>>(options).pipe(
      map((response: ResponseData<TitleModel[]>) => {
        return response;
      })
    );
  }

  update(data: TitleModel, TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_TITLE.UPDATE + '/' + TitleCode,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.put<ResponseData<TitleModel[]>>(options).pipe(
      map((response: ResponseData<TitleModel[]>) => {
        return response;
      })
    );
  }

  delete(TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_TITLE.DELETE + '/' + TitleCode,
      url: URL_COMMON,
    };
    return this.httpClient
      .delete<ResponseData<TitleModel[]>>(options)
      .pipe(
        map((response: ResponseData<TitleModel[]>) => {
          return response;
        })
      );
  }

  export(data: ExportExcelRequest, fileName: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_TITLE.EXPORT_EXCEL + '/' + fileName,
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

  checkExist(titleCode: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_TITLE.CHECK_EXIST,
      url: URL_COMMON,
      params: {
        titleCode: titleCode,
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
