import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { CtgInfProvinceModel } from '@/interfaces/ctg-inf-province.interface';
import { inject, Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
  SearchFilter,
} from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CtgInfProvinceService {
  private readonly httpClient = inject(HttpClientService);

  searchAll(data?: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.PROVINCE.GET_ALL,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<CtgInfProvinceModel[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<CtgInfProvinceModel[]>>) => {
          return response;
        })
      );
  }

  search(params?: any) {
    const options: HttpOptions = {
      path: PATH.PROVINCE.SEARCH,
      url: URL_COMMON,
      params,
    };
    return this.httpClient
      .get<ResponseData<PageResponse<CtgInfProvinceModel[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<CtgInfProvinceModel[]>>) => {
          return response;
        })
      );
  }

  downloadExcel(filter: string, fileName: string, labels: string[]) {
    const options: HttpOptions = {
      path: PATH.PROVINCE.DOWNLOAD_EXCEL + '/' + fileName + '?filter=' + filter,
      url: URL_COMMON,
      responseType: 'blob',
      observe: 'response',
      body: labels,
    };
    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  getDetail(provinceCode: string) {
    const options: HttpOptions = {
      path: PATH.PROVINCE.GET_DETAIL + '/' + provinceCode,
      url: URL_COMMON,
    };
    return this.httpClient
      .get<ResponseData<PageResponse<CtgInfProvinceModel>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<CtgInfProvinceModel>>) => {
          return response;
        })
      );
  }

  create(data: CtgInfProvinceModel) {
    const options: HttpOptions = {
      path: PATH.PROVINCE.CREATE,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<PageResponse<void>>>(options).pipe(
      map((response: ResponseData<PageResponse<void>>) => {
        return response;
      })
    );
  }

  update(data: CtgInfProvinceModel) {
    const options: HttpOptions = {
      path: PATH.PROVINCE.UPDATE,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.put<ResponseData<PageResponse<void>>>(options).pipe(
      map((response: ResponseData<PageResponse<void>>) => {
        return response;
      })
    );
  }

  delete(provinceCode: string) {
    const options: HttpOptions = {
      path: PATH.PROVINCE.DELETE + '/' + provinceCode,
      url: URL_COMMON,
    };
    return this.httpClient
      .delete<ResponseData<PageResponse<void>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<void>>) => {
          return response;
        })
      );
  }

  getAll() {
    const options: HttpOptions = {
      path: PATH.PROVINCE.GET,
      url: URL_COMMON,

    };
    return this.httpClient.get<ResponseData<CtgInfProvinceModel[]>>(options).pipe(
      map((response: ResponseData<CtgInfProvinceModel[]>) => {
        return response;
      })
    );
  }

  checkExist(provinceCode: string) {
    const options: HttpOptions = {
      path: PATH.PROVINCE.CHECK_EXIST,
      url: URL_COMMON,
      params: {
        provinceCode: provinceCode,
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
