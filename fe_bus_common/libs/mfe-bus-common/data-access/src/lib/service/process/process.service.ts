import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  PageableRequest,
  ResponseData,
  SearchFilter,
} from '@mfe/service-common';
import {
  ComCfgProcessTypeModel,
  ProcessModel,
  SearchProcessModel,
} from 'data-access';
import { PATH, URL_BUS_COMMON } from 'constants';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProcessService {
  constructor(private httpClient: HttpClientService) {}

  searchAll(data: PageableRequest) {
    const options: HttpOptions = {
      path: PATH.OPTION.SEARCH_ALL,
      url: URL_BUS_COMMON,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<ProcessModel[]>>(options).pipe(
      map((response: ResponseData<ProcessModel[]>) => {
        return response;
      })
    );
  }

  // search(data: SearchFilter) {
  //   const options: HttpOptions = {
  //     path: PATH.OPTION.SEARCH,
  //     url: URL_BUS_COMMON,
  //     body: { ...data },
  //   };
  //   return this.httpClient.post<ResponseData<ProcessModel[]>>(options).pipe(
  //     map((response: ResponseData<ProcessModel[]>) => {
  //       return response;
  //     })
  //   );
  // }

  search(params: any) {
    const options: HttpOptions = {
      path: PATH.OPTION.SEARCH,
      url: URL_BUS_COMMON,
      params,
    };
    return this.httpClient
      .post<ResponseData<PageResponse<ProcessModel[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<ProcessModel[]>>) => {
          return response;
        })
      );
  }

  // searchAdvance(data: SearchProcessModel) {
  //   const options: HttpOptions = {
  //     path: PATH.OPTION.SEARCH_ADVANCE,
  //     url: URL_BUS_COMMON,
  //     body: { ...data },
  //   };
  //   return this.httpClient.post<ResponseData<ProcessModel[]>>(options).pipe(
  //     map((response: ResponseData<ProcessModel[]>) => {
  //       return response;
  //     })
  //   );
  // }

  searchAdvance(data: SearchProcessModel, params: any) {
    const options: HttpOptions = {
      path: PATH.OPTION.SEARCH_ADVANCE,
      url: URL_BUS_COMMON,
      params,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<ProcessModel[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<ProcessModel[]>>) => {
          return response;
        })
      );
  }

  getProcessType() {
    const options: HttpOptions = {
      path: PATH.OPTION.GET_PROCESS_TYPE,
      url: URL_BUS_COMMON,
    };
    return this.httpClient
      .get<ResponseData<ComCfgProcessTypeModel[]>>(options)
      .pipe(
        map((response: ResponseData<ComCfgProcessTypeModel[]>) => {
          return response;
        })
      );
  }

  download(data: SearchProcessModel, fileName: string) {
    const options: HttpOptions = {
      path: PATH.OPTION.EXCEL + '/' + fileName,
      url: URL_BUS_COMMON,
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
