import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { URL_LOAN } from '@/constants/url.constants';
import { PATH } from '@/constants/path.constants';
import { CtgCfgScoringIndc, CtgCfgScoringIndcAdd } from '@/interfaces/ctg-cfg-scoring-indc.interface';


@Injectable({
  providedIn: 'root',
})
export class CtgCfgScoringIndcService {
  constructor(private readonly httpClient: HttpClientService) { }

  getAllScoring(keyword: string, pageable: { page: number; size: number; sort?: string }) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_INDC.GET_ALL,
      url: URL_LOAN,
      params: {
        keyword: keyword,
        page: pageable.page,
        size: pageable.size,
      },
    };
    return this.httpClient.get<ResponseData<CtgCfgScoringIndc[]>>(options).pipe(
      map((response: ResponseData<CtgCfgScoringIndc[]>) => {
        return response;
      })
    );
  }

  page(groupCode: string, keyword: string, pageable: { page: number; size: number; sort?: string }) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_INDC.PAGE,
      url: URL_LOAN,
      params: {
        groupCode: groupCode,
        keyword: keyword,
        page: pageable.page,
        size: pageable.size,
      },
    };
    return this.httpClient.get<ResponseData<CtgCfgScoringIndc[]>>(options).pipe(
      map((response: ResponseData<CtgCfgScoringIndc[]>) => {
        return response;
      })
    );
  }

  download(fileName?: string, data?: CtgCfgScoringIndc) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_INDC.EXPORT_EXCEL + "/" + fileName,
      url: URL_LOAN,
      responseType: 'blob',
      body: data
    };
    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  addScoring(data: CtgCfgScoringIndcAdd) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_INDC.ADD,
      url: URL_LOAN,
      body: data,
    };
    return this.httpClient.post<ResponseData<CtgCfgScoringIndc>>(options).pipe(
      map((response: ResponseData<CtgCfgScoringIndc>) => {
        return response;
      })
    );
  }

  updateScoring(data: CtgCfgScoringIndcAdd, indicatorCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_INDC.UPDATE + '/' + indicatorCode,
      url: URL_LOAN,
      body: data,
    };
    return this.httpClient.post<ResponseData<CtgCfgScoringIndc>>(options).pipe(
      map((response: ResponseData<CtgCfgScoringIndc>) => {
        return response;
      })
    );
  }

  deleteScoring(indicatorCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_INDC.DELETE + '/' + indicatorCode,
      url: URL_LOAN,
    };
    return this.httpClient.post<ResponseData<CtgCfgScoringIndc>>(options).pipe(
      map((response: ResponseData<CtgCfgScoringIndc>) => {
        return response;
      })
    );
  }

  getOneScoring(indicatorCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_INDC.GET_ONE + '/' + indicatorCode,
      url: URL_LOAN,
    };
    return this.httpClient.get<ResponseData<CtgCfgScoringIndcAdd>>(options).pipe(
      map((response: ResponseData<CtgCfgScoringIndcAdd>) => {
        return response;
      })
    );
  }

  checkCode(indicatorCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_INDC.CHECK_CODE,
      url: URL_LOAN,
      params: {
        indicatorCode: indicatorCode
      },
    };
    return this.httpClient.get<ResponseData<boolean>>(options).pipe(
      map((response: ResponseData<boolean>) => {
        return response;
      })
    );
  }
}
