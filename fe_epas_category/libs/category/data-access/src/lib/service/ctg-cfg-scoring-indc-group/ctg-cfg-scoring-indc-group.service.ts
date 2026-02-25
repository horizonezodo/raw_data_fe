import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
  
} from '@mfe/service-common';
import { PATH, URL_CATEGORY } from 'category-constants';
import { map } from 'rxjs';
import { CtgCfgScoringIndcGroupModel } from '../../models/ctg-cfg-scoring-indc-group/ctg-cfg-scoring-indc-group.model';

@Injectable({
  providedIn: 'root',
})
export class CtgCfgScoringIndcGroupService {
  constructor(private httpClient: HttpClientService) {}

  searchAll(data: any) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_INDC_GROUP.SEARCH,
      url: URL_CATEGORY,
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
      url: URL_CATEGORY,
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
      url: URL_CATEGORY,
      body: { ...data },
    };
    return this.httpClient.post<String>(options).pipe(
      map((response: String) => {
        return response;
      })
    );
  }
  update(data: CtgCfgScoringIndcGroupModel) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_INDC_GROUP.UPDATE,
      url: URL_CATEGORY,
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
      url: URL_CATEGORY,
      params: { scoringIndcGroupCode: scoringIndcGroupCode },
    };
    return this.httpClient.get<CtgCfgScoringIndcGroupModel>(options).pipe(
      map((response: CtgCfgScoringIndcGroupModel) => {
        return response;
      })
    );
  }
  delete(scoringIndcGroupCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_INDC_GROUP.DELETE,
      url: URL_CATEGORY,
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
      url: URL_CATEGORY,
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

}
