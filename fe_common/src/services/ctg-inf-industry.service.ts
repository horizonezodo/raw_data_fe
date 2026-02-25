import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { CtgInfIndustry, CtgInfIndustryResponse } from '@/interfaces/ctg-crm-industry.interface';

@Injectable({
  providedIn: 'root',
})
export class CtgInfIndustryService {
  constructor(private readonly httpClient: HttpClientService) { }

  findOne(id: number) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_INDUSTRY.GET_DETAIL + '/' + id,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<CtgInfIndustry>>(options).pipe(
      map((response: ResponseData<CtgInfIndustry>) => {
        return response;
      })
    );
  }

  create(data: CtgInfIndustry) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_INDUSTRY.CREATE,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  update(id: number, data: CtgInfIndustry) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_INDUSTRY.UPDATE + '/' + id,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.put<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  delete(id: number) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_INDUSTRY.DELETE + '/' + id,
      url: URL_COMMON,
    };
    return this.httpClient.delete<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  downloadExcel(filter: string, labels: string[]) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_INDUSTRY.EXPORT_EXCEL,
      url: URL_COMMON,
      responseType: 'blob',
      observe: 'response',
      params: {
        filter,
        labels,
      },
    };
    return this.httpClient.get<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  searchAll(data?: any) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_INDUSTRY.SEARCH,
      url: URL_COMMON,
      params: { ...data },
    };
    return this.httpClient
      .get<ResponseData<PageResponse<CtgInfIndustryResponse[]>>>(options)
      .pipe(
        map(
          (response: ResponseData<PageResponse<CtgInfIndustryResponse[]>>) => {
            return response;
          }
        )
      );
  }

  checkIndustryCodeExist(industryCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_INF_INDUSTRY.CHECK_EXIST,
      url: URL_COMMON,
      params: {
        industryCode: industryCode,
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
