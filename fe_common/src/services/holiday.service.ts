import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { inject, Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
} from '@epas/core';
import { map } from 'rxjs';
import { Holiday, HolidaySearch } from '@/interfaces/holiday.interface';

@Injectable({
  providedIn: 'root',
})
export class HolidayService {
  private readonly httpClient = inject(HttpClientService);

  list() {
    const options: HttpOptions = {
      path: PATH.CFG_SYS_HOLIDAY.API,
      url: URL_COMMON,
    };
    return this.httpClient
      .get<ResponseData<Holiday[]>>(options)
      .pipe(
        map((response: ResponseData<Holiday[]>) => {
          return response;
        })
      );
  }

  search(data: HolidaySearch, pageable: { page: number; size: number; sort?: string }) {
    const options: HttpOptions = {
      path: PATH.CFG_SYS_HOLIDAY.SEARCH,
      url: URL_COMMON,
      params: {
        page: pageable.page,
        size: pageable.size,
      },
      body: {
        ...data,
      }
    };
    return this.httpClient
      .post<ResponseData<PageResponse<Holiday[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<Holiday[]>>) => {
          return response;
        })
      );
  }

  detail(TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.CFG_SYS_HOLIDAY.API + '/' + TitleCode,
      url: URL_COMMON,
    };
    return this.httpClient
      .get<ResponseData<Holiday[]>>(options)
      .pipe(
        map((response: ResponseData<Holiday[]>) => {
          return response;
        })
      );
  }

  create(data: Holiday[]) {
    const options: HttpOptions = {
      path: PATH.CFG_SYS_HOLIDAY.ADD_ALL,
      url: URL_COMMON,
      body:data,
    };
    return this.httpClient
      .post<ResponseData<Holiday[]>>(options)
      .pipe(
        map((response: ResponseData<Holiday[]>) => {
          return response;
        })
      );
  }

  update(data: Holiday, id: string) {
    const options: HttpOptions = {
      path: PATH.CFG_SYS_HOLIDAY.API + '/' + id,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient
      .put<ResponseData<Holiday[]>>(options)
      .pipe(
        map((response: ResponseData<Holiday[]>) => {
          return response;
        })
      );
  }

  delete(TitleCode: string) {
    const options: HttpOptions = {
      path: PATH.CFG_SYS_HOLIDAY.API + '/' + TitleCode,
      url: URL_COMMON,
    };
    return this.httpClient
      .delete<ResponseData<Holiday[]>>(options)
      .pipe(
        map((response: ResponseData<Holiday[]>) => {
          return response;
        })
      );
  }

  export(data: any) {
    const options: HttpOptions = {
      path: PATH.CFG_SYS_HOLIDAY.EXPORT_EXCEL,
      url: URL_COMMON,
      responseType: 'blob',
      observe: 'response',
      body: { ...data },
    };
    return this.httpClient.post(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  checkExist(positionCode: string) {
    const options: HttpOptions = {
      path: PATH.CFG_SYS_HOLIDAY.CHECK_EXIST,
      url: URL_COMMON,
      params: {
        positionCode: positionCode,
      },
    };
    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((res: ResponseData<boolean>) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error('Có lỗi xảy ra');
      })
    );
  }
}
