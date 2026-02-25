import { PATH } from '@/constants/path.constant';
import { URL_FAC } from '@/constants/url.constant';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FacInfAccBalService {
  private readonly httpClient = inject(HttpClientService);

  getHistory(params: any) {
    const options: HttpOptions = {
      path: PATH.FAC_INF_ACC_BAL.GET_HISTORY,
      url: URL_FAC,
      params: params,
    };
    return this.httpClient.get<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }
}
