import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
  SearchFilter,
} from '@mfe/service-common';
import { PATH, URL_CATEGORY } from 'category-constants';
import { CtgInfWardModel } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class CtgInfWardService {
  constructor(private httpClient: HttpClientService) {}

  searchAll(data?: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.WARD.GET_ALL,
      url: URL_CATEGORY,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<CtgInfWardModel[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<CtgInfWardModel[]>>) => {
          return response;
        })
      );
  }

  search(params?: any) {
    const options: HttpOptions = {
      path: PATH.WARD.SEARCH,
      url: URL_CATEGORY,
      params,
    };
    return this.httpClient
      .get<ResponseData<PageResponse<CtgInfWardModel[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<CtgInfWardModel[]>>) => {
          return response;
        })
      );
  }

  downloadExcel(filter: string, fileName: string, labels: string[]) {
    const options: HttpOptions = {
      path: PATH.WARD.DOWNLOAD_EXCEL + '/' + fileName + '?filter=' + filter,
      url: URL_CATEGORY,
      responseType: 'blob',
      observe: 'response',
      body: labels,
    };
    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  getDetail(wardCode: string) {
    const options: HttpOptions = {
      path: PATH.WARD.GET_DETAIL + '/' + wardCode,
      url: URL_CATEGORY,
    };
    return this.httpClient
      .get<ResponseData<PageResponse<CtgInfWardModel>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<CtgInfWardModel>>) => {
          return response;
        })
      );
  }

  create(data: CtgInfWardModel) {
    const options: HttpOptions = {
      path: PATH.WARD.CREATE,
      url: URL_CATEGORY,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<PageResponse<void>>>(options).pipe(
      map((response: ResponseData<PageResponse<void>>) => {
        return response;
      })
    );
  }

  update(data: CtgInfWardModel) {
    const options: HttpOptions = {
      path: PATH.WARD.UPDATE,
      url: URL_CATEGORY,
      body: { ...data },
    };
    return this.httpClient.put<ResponseData<PageResponse<void>>>(options).pipe(
      map((response: ResponseData<PageResponse<void>>) => {
        return response;
      })
    );
  }

  delete(wardCode: string) {
    const options: HttpOptions = {
      path: PATH.WARD.DELETE + '/' + wardCode,
      url: URL_CATEGORY,
    };
    return this.httpClient
      .delete<ResponseData<PageResponse<void>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<void>>) => {
          return response;
        })
      );
  }

  checkExist(wardCode: string) {
    const options: HttpOptions = {
      path: PATH.WARD.CHECK_EXIST,
      url: URL_CATEGORY,
      params: {
        wardCode: wardCode,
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
