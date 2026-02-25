import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
  SearchFilter,
} from '@mfe/service-common';
import { PATH, URL_ZALO } from 'mfe-zalo/constant';
import {
  SelectBoxResponse,
  Parameter,
  ParameterSearch,
  ParameterStatistics,
} from '../../models/';

@Injectable({
  providedIn: 'root',
})
export class ParameterService {
  constructor(private httpClient: HttpClientService) {}

  getListMdichSdung() {
    const options: HttpOptions = {
      path: PATH.PARAMETER.GET_MDICH_SDUNG,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<SelectBoxResponse[]>>(options).pipe(
      map((response: ResponseData<SelectBoxResponse[]>) => {
        return response;
      })
    );
  }

  findAll(data?: any) {
    const options: HttpOptions = {
      path: PATH.PARAMETER.GET_ALL,
      url: URL_ZALO,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<Parameter[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<Parameter[]>>) => {
          return response;
        })
      );
  }

  searchAll(data?: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.PARAMETER.SEARCH_ALL,
      url: URL_ZALO,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<Parameter[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<Parameter[]>>) => {
          return response;
        })
      );
  }

  create(data: Parameter) {
    const options: HttpOptions = {
      path: PATH.PARAMETER.CREATE,
      url: URL_ZALO,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  update(maTSo: string, data: Parameter) {
    const options: HttpOptions = {
      path: PATH.PARAMETER.UPDATE + '/' + maTSo,
      url: URL_ZALO,
      body: { ...data },
    };
    return this.httpClient.put<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  delete(maTSo: string) {
    const options: HttpOptions = {
      path: PATH.PARAMETER.DELETE + '/' + maTSo,
      url: URL_ZALO,
    };
    return this.httpClient.delete<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  downloadExcel(data: ParameterSearch, fileName: string) {
    const options: HttpOptions = {
      path: PATH.PARAMETER.DOWNLOAD_EXCEL + '/' + fileName,
      url: URL_ZALO,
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
}
