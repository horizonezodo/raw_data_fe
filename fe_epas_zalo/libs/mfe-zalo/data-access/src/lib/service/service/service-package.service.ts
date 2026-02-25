import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, PageResponse, ResponseData, SearchFilter } from '@mfe/service-common';
import { PATH, URL_ZALO } from "mfe-zalo/constant";
import { ServicePackage, ServicePackageDetail, ServicePackageSearch, StatusServicePackageDetail } from "../../models";

@Injectable({
  providedIn: 'root'
})
export class ServicePackageService {
  constructor(private httpClient: HttpClientService) { }

  findAll(data?: ServicePackageSearch) {
    const options: HttpOptions = {
      path: PATH.SERVICE_PACKAGE.GET_ALL,
      url: URL_ZALO,
      body: { ...data }
    };
    return this.httpClient.post<ResponseData<PageResponse<ServicePackage[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<ServicePackage[]>>) => response)
    );
  };

  getDetail(mgdv: string) {
    const options: HttpOptions = {
      url: URL_ZALO,
      path: PATH.SERVICE_PACKAGE.GET_DETAIL,
      params: { mgdv: mgdv },
    };

    return this.httpClient.get<ServicePackageDetail>(options)
  }

  create(data: ServicePackageDetail) {
    const options: HttpOptions = {
      path: PATH.SERVICE_PACKAGE.CREATE,
      url: URL_ZALO,
      body: { ...data }
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  update(data: ServicePackageDetail) {
    const options: HttpOptions = {
      path: PATH.SERVICE_PACKAGE.UPDATE,
      url: URL_ZALO,
      body: { ...data }
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  delete(ids: string[]) {
    const options: HttpOptions = {
      path: PATH.SERVICE_PACKAGE.DELETE,
      url: URL_ZALO,
      body: ids
    };
    return this.httpClient.delete<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  searchAll(data?: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.SERVICE_PACKAGE.SEARCH_ALL,
      url: URL_ZALO,
      body: { ...data }
    };
    return this.httpClient.post<ResponseData<PageResponse<ServicePackage[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<ServicePackage[]>>) => response)
    );
  };

  downloadExcel() {
    const options: HttpOptions = {
      path: PATH.SERVICE_PACKAGE.DOWNLOAD_EXCEL,
      url: URL_ZALO,
      responseType: 'blob',
      observe: 'response',
    };
    return this.httpClient.get<Blob>(options);
  }

  getListTThai(mdm?: string) {
    const options: HttpOptions = {
      path: PATH.SERVICE_PACKAGE.LIST_TTHAI,
      url: URL_ZALO,
      params: {
        mdm: mdm ? mdm : ''
      },
    };
    return this.httpClient.get<ResponseData<StatusServicePackageDetail[]>>(options).pipe(
      map((response: ResponseData<StatusServicePackageDetail[]>) => {
        return response;
      })
    );
  }
}
