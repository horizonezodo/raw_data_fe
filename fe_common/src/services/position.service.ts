import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { PositionModel } from '@/interfaces/position.interface';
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
export class PositionService {
  private readonly httpClient = inject(HttpClientService);

  list() {
    const options: HttpOptions = {
      path: PATH.HRM_INF_POSITION.LIST,
      url: URL_COMMON,
    };
    return this.httpClient
      .get<ResponseData<PositionModel[]>>(options)
      .pipe(
        map((response: ResponseData<PositionModel[]>) => {
          return response;
        })
      );
  }

  search(
    keyword: string,
    pageable: { page: number; size: number; sort?: string }
  ) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_POSITION.SEARCH,
      url: URL_COMMON,
      params: {
        keyword: keyword,
        page: pageable.page,
        size: pageable.size,
      },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<PositionModel[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<PositionModel[]>>) => {
          return response;
        })
      );
  }

  detail(TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_POSITION.DETAIL + '/' + TitleCode,
      url: URL_COMMON,
    };
    return this.httpClient
      .get<ResponseData<PositionModel[]>>(options)
      .pipe(
        map((response: ResponseData<PositionModel[]>) => {
          return response;
        })
      );
  }

  create(data: PositionModel) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_POSITION.CREATE,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<PositionModel[]>>(options)
      .pipe(
        map((response: ResponseData<PositionModel[]>) => {
          return response;
        })
      );
  }

  update(data: PositionModel, TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_POSITION.UPDATE + '/' + TitleCode,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient
      .put<ResponseData<PositionModel[]>>(options)
      .pipe(
        map((response: ResponseData<PositionModel[]>) => {
          return response;
        })
      );
  }

  delete(TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_POSITION.DELETE + '/' + TitleCode,
      url: URL_COMMON,
    };
    return this.httpClient
      .delete<ResponseData<PositionModel[]>>(options)
      .pipe(
        map((response: ResponseData<PositionModel[]>) => {
          return response;
        })
      );
  }

  export(data: ExportExcelRequest, fileName: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_POSITION.EXPORT_EXCEL + '/' + fileName,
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

  checkExist(positionCode: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_POSITION.CHECK_EXIST,
      url: URL_COMMON,
      params: {
        positionCode: positionCode,
      },
    };
    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((res: ResponseData<boolean>) => {
        if (res.status === 200) {
          console.log(res.data);
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      })
    );
  }
}
