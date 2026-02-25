import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
} from '@mfe/service-common';
import { PATH, URL_BUS_PCF } from 'category-constants';
import { map } from 'rxjs';
import { Area, AreaType, Common } from 'category-data-access';
import { WardDto } from 'category-data-access';

@Injectable({
  providedIn: 'root',
})
export class AreaService {
  constructor(private httpClient: HttpClientService) {}

  create(data: FormData) {
    const options: HttpOptions = {
      path: PATH.AREA.CREATE,
      url: URL_BUS_PCF,
      body: data,
    };

    return this.httpClient
      .post<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  update(id: number, data: FormData) {
    const options: HttpOptions = {
      path: PATH.AREA.UPDATE + `/${id}`,
      url: URL_BUS_PCF,
      body: data,
    };

    return this.httpClient
      .put<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  delete(id: number) {
    const options: HttpOptions = {
      path: PATH.AREA.DELETE + `/${id}`,
      url: URL_BUS_PCF,
    };

    return this.httpClient
      .delete<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  getDetail(id: number) {
    const options: HttpOptions = {
      path: PATH.AREA.GET_DETAIL + `/${id}`,
      url: URL_BUS_PCF,
    };

    return this.httpClient
      .get<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  downloadExcel(filter: string, fileName: string, labels: string[]) {
    const options: HttpOptions = {
      path: PATH.AREA.EXPORT_EXCEL + '/' + fileName,
      url: URL_BUS_PCF,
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

  search(data: Area) {
    const options: HttpOptions = {
      path: PATH.AREA.SEARCH,
      url: URL_BUS_PCF,
      body: data,
    };

    return this.httpClient
      .post<ResponseData<PageResponse<Area[]>>>(options)
      .pipe(
        map((res) => {
          if (res.status === 200) {
            return res.data;
          }
          throw new Error(res.message || 'Có lỗi xảy ra');
        })
      );
  }

  getAllWard() {
    const options: HttpOptions = {
      path: PATH.WARDS.FIND_ALL,
      url: URL_BUS_PCF,
    };
    return this.httpClient.get<ResponseData<WardDto[]>>(options).pipe(
      map((response: ResponseData<WardDto[]>) => {
        return response.data;
      })
    );
  }

  getAllAreaType() {
    const options: HttpOptions = {
      path: PATH.AREA_TYPE.GET_ALL,
      url: URL_BUS_PCF,
    };
    return this.httpClient.get<ResponseData<AreaType[]>>(options).pipe(
      map((response: ResponseData<AreaType[]>) => {
        return response.data;
      })
    );
  }

  getAllRuralArea(code: string) {
    const options: HttpOptions = {
      path: PATH.COMMON.GET_ALL_BY_TYPE_CODE,
      url: URL_BUS_PCF,
      params: {
        commonTypeCode: code,
      },
    };
    return this.httpClient.get<ResponseData<Common[]>>(options).pipe(
      map((response: ResponseData<Common[]>) => {
        return this.buildTree(response.data);
      })
    );
  }

  buildTree(flatArray: Common[]): Common[] {
    return flatArray
      .filter((item) => item.parentCode === null)
      .map((item) => {
        // Find all children of current item
        const children = flatArray.filter(
          (child) => child.parentCode === item.commonCode
        );
        return {
          ...item,
          children: children,
        };
      });
  }

  checkExist(areaCode: string) {
    const options: HttpOptions = {
      path: PATH.AREA.CHECK_EXIST,
      url: URL_BUS_PCF,
      params: {
        areaCode: areaCode,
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
