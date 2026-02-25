import { PATH } from '@/constants/path.constant';
import { URL_FAC } from '@/constants/url.constant';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FacCfgMapValueService {
  private readonly httpClient = inject(HttpClientService);

  getMapValue() {
    const options: HttpOptions = {
      path: PATH.FAC_CFG_MAP_VALUE.GET_MAP_VALUE,
      url: URL_FAC,
    };
    return this.httpClient.get<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }
}
