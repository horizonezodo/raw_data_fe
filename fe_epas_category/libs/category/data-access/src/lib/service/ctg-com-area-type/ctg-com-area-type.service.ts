import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  PageableRequest,
  ResponseData,
  SearchFilter,
} from '@mfe/service-common';
import { PATH, URL_BUS_PCF } from 'category-constants';
import { CtgComAreaTypeModel } from '../../models';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CtgComAreaTypeService {
  constructor(private httpClient: HttpClientService) {}

  getAll(data: PageableRequest) {
    const options: HttpOptions = {
      path: PATH.AREA_TYPE_.GET_ALL,
      url: URL_BUS_PCF,
      body: { ...data },
    };
    return this.httpClient.post<CtgComAreaTypeModel[]>(options).pipe(
      map((response: CtgComAreaTypeModel[]) => {
        return response;
      })
    );
  }

  search(params?: any) {
    const options: HttpOptions = {
      path: PATH.AREA_TYPE_.SEARCH,
      url: URL_BUS_PCF,
      params,
    };
    return this.httpClient
      .get<ResponseData<PageResponse<CtgComAreaTypeModel[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<CtgComAreaTypeModel[]>>) => {
          return response;
        })
      );
  }

  downloadExcel(keyword: string, fileName: string, labels: string[]) {
    const options: HttpOptions = {
      path:
        PATH.AREA_TYPE_.EXPORT_EXCEL + '/' + fileName + '?keyword=' + keyword,
      url: URL_BUS_PCF,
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

  create(data: CtgComAreaTypeModel) {
    const options: HttpOptions = {
      path: PATH.AREA_TYPE_.CREATE,
      url: URL_BUS_PCF,
      body: { ...data },
    };
    return this.httpClient.post<String>(options).pipe(
      map((response: String) => {
        return response;
      })
    );
  }
  update(data: CtgComAreaTypeModel) {
    const options: HttpOptions = {
      path: PATH.AREA_TYPE_.UPDATE,
      url: URL_BUS_PCF,
      body: { ...data },
    };
    return this.httpClient.put<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  getDetail(areaTypeCode?: string) {
    const options: HttpOptions = {
      path: PATH.AREA_TYPE_.GET_DETAIL + '/' + areaTypeCode,
      url: URL_BUS_PCF,
    };
    return this.httpClient.get<CtgComAreaTypeModel>(options).pipe(
      map((response: CtgComAreaTypeModel) => {
        return response;
      })
    );
  }
  delete(areaTypeCode: string) {
    const options: HttpOptions = {
      path: PATH.AREA_TYPE_.DELETE + '/' + areaTypeCode,
      url: URL_BUS_PCF,
    };
    return this.httpClient.delete<CtgComAreaTypeModel[]>(options).pipe(
      map((response: CtgComAreaTypeModel[]) => {
        return response;
      })
    );
  }

  getDistinctAreaTypes() {
    const options: HttpOptions = {
      path: PATH.AREA_TYPE_.GET_DISTINCT,
      url: URL_BUS_PCF,
    };
    return this.httpClient
      .get<ResponseData<CtgComAreaTypeModel[]>>(options)
      .pipe(
        map((response: ResponseData<CtgComAreaTypeModel[]>) => {
          return response;
        })
      );
  }
}
