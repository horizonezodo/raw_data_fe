import { inject, Injectable } from '@angular/core';

import { map } from 'rxjs';
import {
  HttpClientService,
  HttpOptions,
  PageableRequest,
  ResponseData,
  SearchFilter,
} from '@epas/core';
import { PATH } from '@/constants/path.constant';
import { URL_BPM } from '@/constants/url.constant';
import { ComCfgSla } from '@/interfaces/ComCfgSla.interface';
import { CtgComCommonModel } from '@/interfaces/common.interface';

@Injectable({
  providedIn: 'root',
})
export class ComcfgSlaProcessService {
  private readonly httpClient = inject(HttpClientService);

  getAll(data: PageableRequest) {
    const options: HttpOptions = {
      path: PATH.SLA_PROCESS.GET_SLA,
      url: URL_BPM,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<ComCfgSla[]>>(options).pipe(
      map((response: ResponseData<ComCfgSla[]>) => {
        return response;
      }),
    );
  }
  findAll(data: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.SLA_PROCESS.SEARCH,
      url: URL_BPM,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<ComCfgSla[]>>(options).pipe(
      map((response: ResponseData<ComCfgSla[]>) => {
        return response;
      }),
    );
  }

  downloadExcel(keyword: string, fileName: string) {
    const options: HttpOptions = {
      path: PATH.SLA_PROCESS.DOWNLOAD_EXCEL,
      url: URL_BPM,
      params: {
        keyword,
        fileName,
      },
      responseType: 'blob',
      observe: 'response',
    };

    return this.httpClient.get(options).pipe(map((response: any) => response));
  }

  getUnit() {
    const options: HttpOptions = {
      path: PATH.SLA_PROCESS.GET_UNIT,
      url: URL_BPM,
    };

    return this.httpClient.get<ResponseData<CtgComCommonModel[]>>(options).pipe(
      map((response: ResponseData<CtgComCommonModel[]>) => {
        return response;
      }),
    );
  }

  getPriorityLevel() {
    const options: HttpOptions = {
      path: PATH.SLA_PROCESS.GET_PRIORITY_LEVEL,
      url: URL_BPM,
    };

    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      }),
    );
  }

  createProcessSla(data: ComCfgSla) {
    const options: HttpOptions = {
      path: PATH.SLA_PROCESS.CREATE,
      url: URL_BPM,
      body: { ...data },
    };

    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      }),
    );
  }

  updateProcessSla(data: ComCfgSla) {
    const options: HttpOptions = {
      path: PATH.SLA_PROCESS.UPDATE,
      url: URL_BPM,
      body: { ...data },
    };

    return this.httpClient.put<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      }),
    );
  }

  deleteProcessSla(data: ComCfgSla) {
    const options: HttpOptions = {
      path: PATH.SLA_PROCESS.DELETE,
      url: URL_BPM,
      body: { ...data },
    };
    console.log(options);

    return this.httpClient.delete<ResponseData<string>>(options).pipe(
      map((response: ResponseData<string>) => {
        return response;
      }),
    );
  }

  getInfoProcessSla(orgCode?: string, processTypeCode?: string) {
    const options: HttpOptions = {
      path: PATH.SLA_PROCESS.GET_INFO_PROCESS + '/' + orgCode + '/' + processTypeCode,
      url: URL_BPM,
    };

    return this.httpClient.get<ResponseData<ComCfgSla>>(options).pipe(
      map((response: ResponseData<ComCfgSla>) => {
        return response;
      }),
    );
  }
}
