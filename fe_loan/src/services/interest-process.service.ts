import { PATH } from "@/constants/path.constants";
import { URL_LOAN } from "@/constants/url.constants";
import { InterestDetailDto, LnmCfgIntRateDTO } from "@/interfaces/interest-process.interface";
import { Injectable, inject } from "@angular/core";
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class InterestProcessService {
  private readonly httpClient = inject(HttpClientService);

  listCode() {
    const options: HttpOptions = {
      path: PATH.INTEREST_PROCESS.LIST_CODE,
      url: URL_LOAN,
    };
    return this.httpClient
      .get<ResponseData<any>>(options)
      .pipe(
        map((response: ResponseData<any>) => {
          return response;
        }),
      );
  }

  downloadFile = (fileId: string) => {
    const options: HttpOptions = {
      path: PATH.PROCESS.DOWNLOAD,
      params: { fileId },
      url: URL_LOAN,
      responseType: 'blob',
    };
    return this.httpClient.post<Blob>(options);
  };


  AllData(pageable: { page: number; size: number; sort?: string }, keyword?: string, commonCodes?: string[]) {
    const options: HttpOptions = {
      path: PATH.INTEREST_PROCESS.LIST,
      url: URL_LOAN,
      params: {
        keyword: keyword,
        page: pageable.page,
        size: pageable.size,
        commonCodes: commonCodes
      },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<LnmCfgIntRateDTO[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<LnmCfgIntRateDTO[]>>) => {
          return response;
        }),
      );
  }

  delete(id?: number) {
    const options: HttpOptions = {
      path: PATH.INTEREST_PROCESS.DELETE + '/' + id,
      url: URL_LOAN,
    };
    return this.httpClient
      .delete<ResponseData<LnmCfgIntRateDTO>>(options)
      .pipe(
        map((response: ResponseData<LnmCfgIntRateDTO>) => {
          return response;
        }),
      );
  }

  GetOne(id?: number) {
    const options: HttpOptions = {
      path: PATH.INTEREST_PROCESS.GET_ONE + '/' + id,
      url: URL_LOAN,
    };
    return this.httpClient
      .get<ResponseData<InterestDetailDto>>(options)
      .pipe(
        map((response: ResponseData<InterestDetailDto>) => {
          return response;
        }),
      );
  }
  create(dto: LnmCfgIntRateDTO) {
    const options: HttpOptions = {
      path: PATH.INTEREST_PROCESS.CREATE,
      body: dto,
      url: URL_LOAN,
    };
    return this.httpClient
      .post<ResponseData<LnmCfgIntRateDTO>>(options)
      .pipe(
        map((response: ResponseData<LnmCfgIntRateDTO>) => {
          return response;
        }),
      );
  }

  update(dto: LnmCfgIntRateDTO, id?: number) {
    const options: HttpOptions = {
      path: PATH.INTEREST_PROCESS.UPDATE + '/' + id,
      body: dto,
      url: URL_LOAN,
    };
    return this.httpClient
      .post<ResponseData<LnmCfgIntRateDTO>>(options)
      .pipe(
        map((response: ResponseData<LnmCfgIntRateDTO>) => {
          return response;
        }),
      );
  }

  getApprovalDetail(taskId?: string) {
    const options: HttpOptions = {
      path: PATH.PROCESS.GET_DETAIL + '/' + taskId,
      url: URL_LOAN,
    };
    return this.httpClient
      .get<ResponseData<InterestDetailDto>>(options)
      .pipe(
        map((response: ResponseData<InterestDetailDto>) => {
          return response;
        }),
      );
  }

  getInterestRateList() {
    const options: HttpOptions = {
      path: PATH.INTEREST_PROCESS.INTEREST_RATE,
      url: URL_LOAN,
    };
    return this.httpClient
      .get<ResponseData<Array<{ interestRateCode?: string; interestRateName?: string }>>>(options)
      .pipe(
        map((response: ResponseData<Array<{ interestRateCode?: string; interestRateName?: string }>>) => {
          return response;
        }),
      );
  }

  exportExcel(): Observable<Blob> {
    return this.httpClient.post({
      path: PATH.INTEREST_PROCESS.EXPORT_EXCEL,
      url: URL_LOAN,
      responseType: 'blob',
    });
  }
}
