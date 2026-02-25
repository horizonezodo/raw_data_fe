import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { SystemParamDto, SystemParamResponse } from '@/interfaces/system-param.interface';
import { inject, Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  LabelExcelDto,
  ResponseData,
  SearchFilter,
} from '@epas/core';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SystemParamService {
  private readonly httpClient = inject(HttpClientService);

  searchSystemParams(
    searchFilter: SearchFilter
  ): Observable<ResponseData<SystemParamResponse[]>> {
    const options: HttpOptions = {
      path: PATH.SYSTEM_PARAMETER.SEARCH,
      url: URL_COMMON,
      body: { ...searchFilter },
    };
    return this.httpClient
      .post<ResponseData<SystemParamResponse[]>>(options)
      .pipe(
        map((response: ResponseData<SystemParamResponse[]>) => {
          if (response.status === 200) {
            return response;
          } else {
            throw new Error(
              response.message || 'Có lỗi xảy ra khi tìm kiếm tham số hệ thống'
            );
          }
        })
      );
  }

  downloadExcel(filter: string, labels: LabelExcelDto[]) {
    const options: HttpOptions = {
      path: PATH.SYSTEM_PARAMETER.EXPORT_EXCEL,
      url: URL_COMMON,
      responseType: 'blob',
      observe: 'response',
      body: {
        filter: filter,
        labels: labels,
      },
    };
    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  delete(id: number) {
    const options: HttpOptions = {
      path: PATH.SYSTEM_PARAMETER.DELETE + `/${id}`,
      url: URL_COMMON,
    };

    return this.httpClient
      .delete<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  create(data: SystemParamDto) {
    const options: HttpOptions = {
      path: PATH.SYSTEM_PARAMETER.CREATE,
      url: URL_COMMON,
      body: data,
    };

    return this.httpClient
      .post<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  update(id: number, data: SystemParamDto) {
    const options: HttpOptions = {
      path: PATH.SYSTEM_PARAMETER.UPDATE + `/${id}`,
      url: URL_COMMON,
      body: data,
    };

    return this.httpClient
      .put<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  getDetail(id: number) {
    const options: HttpOptions = {
      path: PATH.SYSTEM_PARAMETER.GET_DETAIL + `/${id}`,
      url: URL_COMMON,
    };

    return this.httpClient
      .get<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }
}
