import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { URL_LOAN } from '@/constants/url.constants';
import { PATH } from '@/constants/path.constants';
import { CtgCfgScoringIndc, CtgCfgScoringIndcMap } from '@/interfaces/ctg-cfg-scoring-indc.interface';


@Injectable({
  providedIn: 'root',
})
export class CtgCfgScoringIndcMappService {
  constructor(private readonly httpClient: HttpClientService) { }

  save(data: CtgCfgScoringIndcMap) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_INDC_MAPP.SAVE,
      url: URL_LOAN,
      body: data,
    };

    return this.httpClient.post<ResponseData<Record<string, CtgCfgScoringIndc[]>>>(options).pipe(
      map((response: ResponseData<Record<string, CtgCfgScoringIndc[]>>) => response.data)
    );
  }

  delete(code: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_INDC_MAPP.DELETE,
      url: URL_LOAN,
      params: {
        groupCode: code
      },
    };

    return this.httpClient.post<ResponseData<Record<string, CtgCfgScoringIndc[]>>>(options).pipe(
      map((response: ResponseData<Record<string, CtgCfgScoringIndc[]>>) => response.data)
    );
  }
}
