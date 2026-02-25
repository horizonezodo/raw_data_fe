import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
} from '@mfe/service-common';
import { PATH, URL_CATEGORY } from 'category-constants';
import { HrmInfTitleModel } from '../../models';
import { map } from 'rxjs';
import { ExportExcelDTO } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class HrmInfTitleService {
  constructor(private httpClient: HttpClientService) {}

  search(
    keyword: string,
    pageable: { page: number; size: number; sort?: string }
  ) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_TITLE.SEARCH,
      url: URL_CATEGORY,
      params: {
        keyword: keyword,
        page: pageable.page,
        size: pageable.size,
      },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<HrmInfTitleModel[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<HrmInfTitleModel[]>>) => {
          return response;
        })
      );
  }

  detail(TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_TITLE.DETAIL + '/' + TitleCode,
      url: URL_CATEGORY,
    };
    return this.httpClient.get<ResponseData<HrmInfTitleModel[]>>(options).pipe(
      map((response: ResponseData<HrmInfTitleModel[]>) => {
        return response;
      })
    );
  }

  create(data: HrmInfTitleModel) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_TITLE.CREATE,
      url: URL_CATEGORY,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<HrmInfTitleModel[]>>(options).pipe(
      map((response: ResponseData<HrmInfTitleModel[]>) => {
        return response;
      })
    );
  }

  update(data: HrmInfTitleModel, TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_TITLE.UPDATE + '/' + TitleCode,
      url: URL_CATEGORY,
      body: { ...data },
    };
    return this.httpClient.put<ResponseData<HrmInfTitleModel[]>>(options).pipe(
      map((response: ResponseData<HrmInfTitleModel[]>) => {
        return response;
      })
    );
  }

  delete(TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_TITLE.DELETE + '/' + TitleCode,
      url: URL_CATEGORY,
    };
    return this.httpClient
      .delete<ResponseData<HrmInfTitleModel[]>>(options)
      .pipe(
        map((response: ResponseData<HrmInfTitleModel[]>) => {
          return response;
        })
      );
  }

  export(data: ExportExcelDTO) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_TITLE.EXPORT_EXCEL,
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

  checkExist(titleCode: string) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_TITLE.CHECK_EXIST,
      url: URL_CATEGORY,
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
