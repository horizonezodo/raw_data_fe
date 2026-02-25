import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import {
  ComSysWorkingHourModel,
  WorkingHourSearch,
} from '@/interfaces/com-sys-working-hour.interface';

import { inject, Injectable, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SysWorkingHourService {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  private readonly httpClient = inject(HttpClientService);

  getAll(data: WorkingHourSearch) {
    const options: HttpOptions = {
      path: PATH.COM_SYS_WORKING_HOUR.SEARCH,
      params: {
        keyword: data.keyword,
        page: data.page ?? 0,
        size: data.size ?? 10,
        sort: `${data.sortBy ?? 'id'},${data.sortDirection ?? 'asc'}`,
      },
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      }),
    );
  }

  getDetail(id: number) {
    const options: HttpOptions = {
      path: `${PATH.COM_SYS_WORKING_HOUR.API}/${id}`,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<ComSysWorkingHourModel>>(options).pipe(
      map((response: ResponseData<ComSysWorkingHourModel>) => {
        return response;
      }),
    );
  }

  create(data: ComSysWorkingHourModel[]) {
    const options: HttpOptions = {
      path: PATH.COM_SYS_WORKING_HOUR.ADD,
      url: URL_COMMON,
      body: data,
    };
    return this.httpClient.post<ResponseData<ComSysWorkingHourModel>>(options).pipe(
      map((response: ResponseData<ComSysWorkingHourModel>) => {
        return response;
      }),
    );
  }

  update(id: number, data: ComSysWorkingHourModel) {
    const options: HttpOptions = {
      path: `${PATH.COM_SYS_WORKING_HOUR.API}/${id}`,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.put<ResponseData<ComSysWorkingHourModel>>(options).pipe(
      map((response: ResponseData<ComSysWorkingHourModel>) => {
        return response;
      }),
    );
  }

  delete(id: number) {
    const options: HttpOptions = {
      path: `${PATH.COM_SYS_WORKING_HOUR.API}/${id}`,
      url: URL_COMMON,
    };
    return this.httpClient.delete<ResponseData<ComSysWorkingHourModel>>(options).pipe(
      map((response: ResponseData<ComSysWorkingHourModel>) => {
        return response;
      }),
    );
  }

  exportExcel(data: any) {
    const options: HttpOptions = {
      path: PATH.COM_SYS_WORKING_HOUR.EXPORT_EXCEL,
      url: URL_COMMON,
      responseType: 'blob',
      observe: 'response',
      params: data,
    };
    return this.httpClient.post(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }
}
