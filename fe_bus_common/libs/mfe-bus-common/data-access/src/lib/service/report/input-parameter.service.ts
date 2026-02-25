import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
} from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import { InputParameter, InputParameterSearch } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class InputParameterService {
  constructor(private httpClient: HttpClientService) {}

  getAll(params?: any) {
    const options: HttpOptions = {
      path: PATH.INPUT_PARAMETER.GET_ALL,
      url: URL_BUS_COMMON,
      params,
    };

    return this.httpClient
      .get<ResponseData<PageResponse<InputParameter[]>>>(options)
      .pipe(
        map((res) => {
          if (res.status === 200) {
            return res.data;
          }
          throw new Error(res.message || 'Có lỗi xảy ra');
        })
      );
  }

  getDetail(inputParameterId: string) {
    const options: HttpOptions = {
      path: PATH.INPUT_PARAMETER.GET_DETAIL + '/' + inputParameterId,
      url: URL_BUS_COMMON,
    };

    return this.httpClient
      .get<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  create(data: InputParameter) {
    const options: HttpOptions = {
      path: PATH.INPUT_PARAMETER.CREATE,
      url: URL_BUS_COMMON,
      body: data,
    };

    return this.httpClient
      .post<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  update(inputParameterId: string, data: InputParameter) {
    const options: HttpOptions = {
      path: PATH.INPUT_PARAMETER.UPDATE + '/' + inputParameterId,
      url: URL_BUS_COMMON,
      body: data,
    };

    return this.httpClient
      .put<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  delete(inputParameterId: string) {
    const options: HttpOptions = {
      path: PATH.INPUT_PARAMETER.DELETE + '/' + inputParameterId,
      url: URL_BUS_COMMON,
    };
    return this.httpClient.delete<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  getParamTarget(reportCode: string) {
    const options: HttpOptions = {
      path: PATH.INPUT_PARAMETER.GET_TARGET_NAME,
      url: URL_BUS_COMMON,
      params: { reportCode },
    };

    return this.httpClient
      .get<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  getParamResource(reportCode: string) {
    const options: HttpOptions = {
      path: PATH.INPUT_PARAMETER.GET_RESOURCE_NAME,
      url: URL_BUS_COMMON,
      params: { reportCode },
    };

    return this.httpClient
      .get<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  getSource(params?: any) {
    const options: HttpOptions = {
      path: PATH.INPUT_PARAMETER.GET_SOURCE,
      url: URL_BUS_COMMON,
      params,
    };

    return this.httpClient
      .get<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  checkExist(reportCode: string, parameterCode: string) {
    const options: HttpOptions = {
      path: PATH.INPUT_PARAMETER.CHECK_EXIST,
      url: URL_BUS_COMMON,
      params: {
        reportCode: reportCode,
        parameterCode: parameterCode,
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
