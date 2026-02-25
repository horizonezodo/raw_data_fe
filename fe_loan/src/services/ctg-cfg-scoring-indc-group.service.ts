import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { URL_LOAN } from '@/constants/url.constants';
import { PATH } from '@/constants/path.constants';
import { CtgCfgScoringIndcGroupModel } from '@/interfaces/ctg-cfg-scoring-indc-group.interface';
import { CtgCfgScoringIndcGroupDTO } from '@/interfaces/ctg-cfg-scoring-indc.interface';

@Injectable({
  providedIn: 'root',
})
export class CtgCfgScoringIndcGroupService {
  constructor(private readonly httpClient: HttpClientService) { }

  searchAll(data: any) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_INDC_GROUP.SEARCH,
      url: URL_LOAN,
      params: data,
    };
    return this.httpClient
      .get<ResponseData<PageResponse<CtgCfgScoringIndcGroupModel[]>>>(options)
      .pipe(
        map(
          (
            response: ResponseData<PageResponse<CtgCfgScoringIndcGroupModel[]>>
          ) => {
            return response;
          }
        )
      );
  }

  downloadExcel(keyword: string, fileName: string, labels: string[]) {
    const options: HttpOptions = {
      path:
        PATH.CTG_CFG_SCORING_INDC_GROUP.EXPORT_EXCEL +
        '/' +
        fileName +
        '?keyword=' +
        keyword,
      url: URL_LOAN,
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

  create(data: CtgCfgScoringIndcGroupModel) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_INDC_GROUP.CREATE,
      url: URL_LOAN,
      body: { ...data },
    };
    return this.httpClient.post<string>(options).pipe(
      map((response: string) => {
        return response;
      })
    );
  }
  update(data: CtgCfgScoringIndcGroupModel) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_INDC_GROUP.UPDATE,
      url: URL_LOAN,
      body: { ...data },
    };
    return this.httpClient.put<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  getDetail(scoringIndcGroupCode?: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_INDC_GROUP.GET_DETAIL,
      url: URL_LOAN,
      params: { scoringIndcGroupCode: scoringIndcGroupCode },
    };
    return this.httpClient.get<ResponseData<CtgCfgScoringIndcGroupModel>>(options).pipe(
      map((response: ResponseData<CtgCfgScoringIndcGroupModel>) => {
        return response;
      })
    );
  }
  delete(scoringIndcGroupCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_INDC_GROUP.DELETE,
      url: URL_LOAN,
      params: { scoringIndcGroupCode: scoringIndcGroupCode },
    };
    return this.httpClient.delete<void>(options).pipe(
      map((response: void) => {
        return response;
      })
    );
  }

  checkExist(scoringIndcGroupCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_INDC_GROUP.CHECK_EXIST,
      url: URL_LOAN,
      params: {
        scoringIndcGroupCode: scoringIndcGroupCode,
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

  getAllScoring(scoringTypeCode: string, keyword: string, pageable: { page: number; size: number; sort?: string }) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_INDC_GROUP.GET_ALL,
      url: URL_LOAN,
      params: {
        scoringTypeCode: scoringTypeCode,
        keyword: keyword,
        page: pageable.page,
        size: pageable.size,
      },
    };
    return this.httpClient.get<ResponseData<CtgCfgScoringIndcGroupDTO[]>>(options).pipe(
      map((response: ResponseData<CtgCfgScoringIndcGroupDTO[]>) => {
        return response;
      })
    );
  }

}
