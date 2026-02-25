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
import { Ward } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class WardService {
  constructor(private httpClient: HttpClientService) {}

  findAll(data?: Ward) {
    const options: HttpOptions = {
      path: PATH.WARDS.GET_ALL,
      url: URL_CATEGORY,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<Ward[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<Ward[]>>) => {
          return response;
        })
      );
  }

  findOne(id: number) {
    const options: HttpOptions = {
      path: PATH.WARDS.GET_ONE + '/' + id,
      url: URL_CATEGORY,
    };
    return this.httpClient.get<ResponseData<Ward>>(options).pipe(
      map((response: ResponseData<Ward>) => {
        return response;
      })
    );
  }

  create(data: Ward) {
    const options: HttpOptions = {
      path: PATH.WARDS.CREATE,
      url: URL_CATEGORY,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<void>>(options).pipe(
      map((response: ResponseData<void>) => {
        return response;
      })
    );
  }

  update(id: number, data: Ward) {
    const options: HttpOptions = {
      path: PATH.WARDS.UPDATE + '/' + id,
      url: URL_CATEGORY,
      body: { ...data },
    };
    return this.httpClient.put<ResponseData<void>>(options).pipe(
      map((response: ResponseData<void>) => {
        return response;
      })
    );
  }

  delete(id: number) {
    const options: HttpOptions = {
      path: PATH.WARDS.DELETE + '/' + id,
      url: URL_CATEGORY,
    };
    return this.httpClient.delete<ResponseData<void>>(options).pipe(
      map((response: ResponseData<void>) => {
        return response;
      })
    );
  }

  downloadExcel(data: Ward, fileName: string) {
    const options: HttpOptions = {
      path: PATH.WARDS.DOWNLOAD_EXCEL + '/' + fileName,
      url: URL_CATEGORY,
      responseType: 'blob',
      observe: 'response',
      body: { ...data },
    };
    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  searchAll(data: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.WARDS.SEARCH_ALL,
      url: URL_CATEGORY,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<Ward[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<Ward[]>>) => {
          return response;
        })
      );
  }
}
