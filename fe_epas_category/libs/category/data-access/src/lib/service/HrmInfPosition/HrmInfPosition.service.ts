import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
} from '@mfe/service-common';
import { PATH, URL_CATEGORY } from 'category-constants';
import { HrmInfPositionModel } from '../../models';
import { map } from 'rxjs';
import { ExportExcelDTO } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class HrmInfPositionService {
  constructor(private httpClient: HttpClientService) {}

  list() {
    const options: HttpOptions = {
      path: PATH.HRM_INF_POSITION.LIST,
      url: URL_CATEGORY,
    };
    return this.httpClient
      .get<ResponseData<HrmInfPositionModel[]>>(options)
      .pipe(
        map((response: ResponseData<HrmInfPositionModel[]>) => {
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
      url: URL_CATEGORY,
      params: {
        keyword: keyword,
        page: pageable.page,
        size: pageable.size,
      },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<HrmInfPositionModel[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<HrmInfPositionModel[]>>) => {
          return response;
        })
      );
  }

  detail(TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_POSITION.DETAIL + '/' + TitleCode,
      url: URL_CATEGORY,
    };
    return this.httpClient
      .get<ResponseData<HrmInfPositionModel[]>>(options)
      .pipe(
        map((response: ResponseData<HrmInfPositionModel[]>) => {
          return response;
        })
      );
  }

  create(data: HrmInfPositionModel) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_POSITION.CREATE,
      url: URL_CATEGORY,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<HrmInfPositionModel[]>>(options)
      .pipe(
        map((response: ResponseData<HrmInfPositionModel[]>) => {
          return response;
        })
      );
  }

  update(data: HrmInfPositionModel, TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_POSITION.UPDATE + '/' + TitleCode,
      url: URL_CATEGORY,
      body: { ...data },
    };
    return this.httpClient
      .put<ResponseData<HrmInfPositionModel[]>>(options)
      .pipe(
        map((response: ResponseData<HrmInfPositionModel[]>) => {
          return response;
        })
      );
  }

  delete(TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_POSITION.DELETE + '/' + TitleCode,
      url: URL_CATEGORY,
    };
    return this.httpClient
      .delete<ResponseData<HrmInfPositionModel[]>>(options)
      .pipe(
        map((response: ResponseData<HrmInfPositionModel[]>) => {
          return response;
        })
      );
  }

  export(data: ExportExcelDTO) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_POSITION.EXPORT_EXCEL,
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

  checkExist(positionCode: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_POSITION.CHECK_EXIST,
      url: URL_CATEGORY,
      params: {
        positionCode: positionCode,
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
