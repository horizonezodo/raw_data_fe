import { PATH } from '@/constants/path.constant';
import { URL_FAC } from '@/constants/url.constant';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FacCfgAccPurposeService {
  private readonly httpClient = inject(HttpClientService);

  searchAll(params?: any) {
    const options: HttpOptions = {
      path: PATH.FAC_CFG_ACC_PURPOSE.GET_ALL,
      url: URL_FAC,
      params: {
        params,
      },
    };
    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      }),
    );
  }
}
