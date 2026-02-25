import { inject, Injectable } from '@angular/core';

import { map } from 'rxjs';
import { HttpClientService, HttpOptions, PageableRequest, PageResponse, ResponseData } from '@epas/core';
import { PATH } from '@/constants/path.constant';
import { CtgComAreaTypeModel } from '@/interfaces/ctg-com-area-type.interface';
import { URL_COMMON } from '@/constants/url.constant';

@Injectable({
  providedIn: 'root',
})
export class CtgComAreaTypeService {
  private readonly httpClient = inject(HttpClientService);


  getAll(data: PageableRequest) {
    const options: HttpOptions = {
      path: PATH.AREA_TYPE.GET_ALL_PAGE,
      url: URL_COMMON,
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
      path: PATH.AREA_TYPE.SEARCH,
      url: URL_COMMON,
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
        PATH.AREA_TYPE.EXPORT_EXCEL + '/' + fileName + '?keyword=' + keyword,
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

  create(data: CtgComAreaTypeModel) {
    const options: HttpOptions = {
      path: PATH.AREA_TYPE.CREATE,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.post<string>(options).pipe(
      map((response: string) => {
        return response;
      })
    );
  }
  update(data: CtgComAreaTypeModel) {
    const options: HttpOptions = {
      path: PATH.AREA_TYPE.UPDATE,
      url: URL_COMMON,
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
      path: PATH.AREA_TYPE.GET_DETAIL + '/' + areaTypeCode,
      url: URL_COMMON,
    };
    return this.httpClient.get<CtgComAreaTypeModel>(options).pipe(
      map((response: CtgComAreaTypeModel) => {
        return response;
      })
    );
  }
  delete(areaTypeCode: string) {
    const options: HttpOptions = {
      path: PATH.AREA_TYPE.DELETE + '/' + areaTypeCode,
      url: URL_COMMON,
    };
    return this.httpClient.delete<CtgComAreaTypeModel[]>(options).pipe(
      map((response: CtgComAreaTypeModel[]) => {
        return response;
      })
    );
  }

  getDistinctAreaTypes() {
    const options: HttpOptions = {
      path: PATH.AREA_TYPE.GET_DISTINCT,
      url: URL_COMMON,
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
