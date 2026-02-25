import { Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, PageResponse, ResponseData, SearchFilter } from '@mfe/service-common';
import { BusModule, SystemParamDto, SystemParamResponse } from 'admin/data-access';
import { Labels }from 'data-access';
import { PATH, URL_ADMIN, URL_BUS_PCF } from 'dashboard-constants';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SystemParamService {
  constructor(private httpClient: HttpClientService) {}

  searchSystemParams(searchFilter: SearchFilter): Observable<PageResponse<SystemParamResponse[]>> {
    const options: HttpOptions = {
      path: PATH.SYSTEM_PARAMETER.SEARCH,
      url: URL_ADMIN,
      body: { ...searchFilter },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<SystemParamResponse[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<SystemParamResponse[]>>) => {
          if (response.status === 200) {
            return response.data;
          } else {
            throw new Error(response.message || 'Có lỗi xảy ra khi tìm kiếm tham số hệ thống');
          }
        })
      );
  }

  downloadExcel(filter: string, labels: Labels[]) {
    const options: HttpOptions = {
      path: PATH.SYSTEM_PARAMETER.EXPORT_EXCEL,
      url: URL_ADMIN,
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
      url: URL_ADMIN,
    };

    return this.httpClient
      .delete<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  create(data: SystemParamDto) {
    const options: HttpOptions = {
      path: PATH.SYSTEM_PARAMETER.CREATE,
      url: URL_ADMIN,
      body: data,
    };

    return this.httpClient
      .post<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  update(id: number, data: SystemParamDto) {
    const options: HttpOptions = {
      path: PATH.SYSTEM_PARAMETER.UPDATE + `/${id}`,
      url: URL_ADMIN,
      body: data,
    };

    return this.httpClient
      .put<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  getDetail(id: number) {
    const options: HttpOptions = {
      path: PATH.SYSTEM_PARAMETER.GET_DETAIL + `/${id}`,
      url: URL_ADMIN,
    };

    return this.httpClient
      .get<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  getAllModule() {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_BUS_MODULE.GET_ALL,
      url: URL_ADMIN,
    };

    return this.httpClient.get<ResponseData<BusModule[]>>(options)
      .pipe(map((response: ResponseData<BusModule[]>) => {
        if (response.status === 200) {
          return response.data;
        }
        throw new Error(response.message || 'Có lỗi xảy ra khi lấy thông tin mã phân hệ');
      }));
  }
}
