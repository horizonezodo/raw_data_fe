import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
} from '@mfe/service-common';
import { PATH } from 'libs/dashboard/constants/src/lib/path.constants';
import {
  URL_ADMIN,
  URL_BUS_PCF,
} from 'libs/dashboard/constants/src/lib/url.constant';
import { map, } from 'rxjs';
import {
  Labels,
  Organization,
  ReportParamBase,
  ReportParamBaseSearch,
} from '../../models';

@Injectable({
  providedIn: 'root',
})
export class ReportParamBaseService {
  constructor(private httpClient: HttpClientService) {}
  organizations: Organization[];

  create(data: FormData) {
    const options: HttpOptions = {
      path: PATH.REPORT_TEMPLATE_BASE.CREATE,
      url: URL_ADMIN,
      body: data,
    };

    return this.httpClient
      .post<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  update(id: number, data: FormData) {
    const options: HttpOptions = {
      path: PATH.REPORT_TEMPLATE_BASE.UPDATE + `/${id}`,
      url: URL_ADMIN,
      body: data,
    };

    return this.httpClient
      .put<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  delete(id: number) {
    const options: HttpOptions = {
      path: PATH.REPORT_TEMPLATE_BASE.DELETE + `/${id}`,
      url: URL_ADMIN,
    };

    return this.httpClient
      .delete<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  getDetail(id: number) {
    const options: HttpOptions = {
      path: PATH.REPORT_TEMPLATE_BASE.GET_DETAIL + `/${id}`,
      url: URL_ADMIN,
    };

    return this.httpClient
      .get<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  // getAll() {
  //   const options: HttpOptions = {
  //     path: PATH.REPORT_TEMPLATE_BASE.GET_ALL,
  //     url: URL_ADMIN,
  //   };

  //   return this.httpClient.get<ResponseData<any>>(options).pipe(
  //     map((res) => {
  //       if (res.status === 200) {
  //         return res.data;
  //       }
  //       throw new Error(res.message || 'Có lỗi xảy ra');
  //     })
  //   );
  // }

  downloadExcel(filter: string, fileName: string, labels: Labels[]) {
    const options: HttpOptions = {
      path: PATH.REPORT_TEMPLATE_BASE.EXPORT_EXCEL + '/' + fileName,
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

  search(data: ReportParamBaseSearch) {
    const options: HttpOptions = {
      path: PATH.REPORT_TEMPLATE_BASE.SEARCH,
      url: URL_ADMIN,
      body: data,
    };

    return this.httpClient
      .post<ResponseData<PageResponse<ReportParamBase[]>>>(options)
      .pipe(
        map((res) => {
          if (res.status === 200) {
            return res.data;
          }
          throw new Error(res.message || 'Có lỗi xảy ra');
        })
      );
  }

  getAllOrganization() {
    const options: HttpOptions = {
      path: PATH.ORGANIZATION.GET_ALL,
      url: URL_BUS_PCF,
    };
    return this.httpClient.get<ResponseData<Organization[]>>(options).pipe(
      map((res: ResponseData<Organization[]>) => {
        if (res.status === 200) {
          this.organizations = res.data;
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      })
    );
  }

  checkParamBaseCodeExist(paramBaseCode: string){
    const options: HttpOptions = {
      path: PATH.REPORT_TEMPLATE_BASE.CHECK_CODE_EXIST,
      url: URL_ADMIN,
      params: {
        paramBaseCode
      }
    };
    return this.httpClient.get<ResponseData<boolean>>(options).pipe(
      map((res: ResponseData<boolean>) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      })
    );
  }
}
