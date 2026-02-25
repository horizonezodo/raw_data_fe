import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
} from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import { ParameterConstrain } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class ParameterConstrainService {
  constructor(private httpClient: HttpClientService) {}

  getAll(params?: any) {
    const options: HttpOptions = {
      path: PATH.PARAMETER_CONSTRAIN.GET_ALL,
      url: URL_BUS_COMMON,
      params,
    };

    return this.httpClient
      .get<ResponseData<PageResponse<ParameterConstrain[]>>>(options)
      .pipe(
        map((res) => {
          if (res.status === 200) {
            return res.data;
          }
          throw new Error(res.message || 'Có lỗi xảy ra');
        })
      );
  }

  getDetail(id: string) {
    const options: HttpOptions = {
      path: PATH.PARAMETER_CONSTRAIN.GET_DETAIL + '/' + id,
      url: URL_BUS_COMMON,
    };

    return this.httpClient
      .get<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  create(data: FormData) {
    const options: HttpOptions = {
      path: PATH.PARAMETER_CONSTRAIN.CREATE,
      url: URL_BUS_COMMON,
      body: data,
    };

    return this.httpClient
      .post<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  update(id: string, data: FormData) {
    const options: HttpOptions = {
      path: PATH.PARAMETER_CONSTRAIN.UPDATE + '/' + id,
      url: URL_BUS_COMMON,
      body: data,
    };

    return this.httpClient
      .put<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  delete(id: string) {
    const options: HttpOptions = {
      path: PATH.PARAMETER_CONSTRAIN.DELETE + '/' + id,
      url: URL_BUS_COMMON,
    };
    return this.httpClient.delete<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }
}
