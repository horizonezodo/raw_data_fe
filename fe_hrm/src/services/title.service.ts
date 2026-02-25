import { PATH } from '@/constants/path.constant';
import { URL_HRM } from '@/constants/url.constant';
import { TitleModel } from '@/interfaces/title.interface';
import { inject, Injectable } from '@angular/core';
import {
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

  search(keyword: string, pageable: { page: number; size: number; sort?: string }) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_TITLE.SEARCH,
      url: URL_HRM,
      params: {
        keyword: keyword,
        page: pageable.page,
        size: pageable.size,
      },
    };
    return this.httpClient.post<ResponseData<PageResponse<TitleModel[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<TitleModel[]>>) => {
        return response;
      }),
    );
  }

  getDetail(TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_TITLE.DETAIL + '/' + TitleCode,
      url: URL_HRM,
    };
    return this.httpClient.get<ResponseData<TitleModel[]>>(options).pipe(
      map((response: ResponseData<TitleModel[]>) => {
        return response;
      }),
    );
  }

  getAll() {
    const options: HttpOptions = {
      path: PATH.HRM_INF_TITLE.GET_ALL,
      url: URL_HRM,
    };
    return this.httpClient.get<ResponseData<TitleModel[]>>(options).pipe(
      map((response: ResponseData<TitleModel[]>) => {
        return response.data;
      })
    )
  }

  create(data: TitleModel) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_TITLE.CREATE,
      url: URL_HRM,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<TitleModel[]>>(options).pipe(
      map((response: ResponseData<TitleModel[]>) => {
        return response;
      }),
    );
  }

  update(data: TitleModel, TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_TITLE.UPDATE + '/' + TitleCode,
      url: URL_HRM,
      body: { ...data },
    };
    return this.httpClient.put<ResponseData<TitleModel[]>>(options).pipe(
      map((response: ResponseData<TitleModel[]>) => {
        return response;
      }),
    );
  }

  delete(TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_TITLE.DELETE + '/' + TitleCode,
      url: URL_HRM,
    };
    return this.httpClient.delete<ResponseData<TitleModel[]>>(options).pipe(
      map((response: ResponseData<TitleModel[]>) => {
        return response;
      }),
    );
  }

  export(fileName: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_TITLE.EXPORT_EXCEL,
      url: URL_HRM,
      params: {
        fileName: fileName
      },
      responseType: 'blob',
      observe: 'response',
    };
    return this.httpClient.post(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

  checkExist(titleCode: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_TITLE.CHECK_EXIST,
      url: URL_HRM,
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
      }),
    );
  }
}
