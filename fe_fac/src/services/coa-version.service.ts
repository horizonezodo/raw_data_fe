
import { PATH } from '@/constants/path.constant';
import { URL_FAC } from '@/constants/url.constant';
import { CoaVerrsion } from '@/interfaces/coa-version.interface';
import { inject, Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  ResponseData,
} from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CoaVersionService {
  private readonly httpClient = inject(HttpClientService);

  getAll() {
    const options: HttpOptions = {
      path: PATH.COA_VERSION.GET_ALL,
      url: URL_FAC,

    };
    return this.httpClient.get<ResponseData<CoaVerrsion[]>>(options).pipe(
      map((response: ResponseData<CoaVerrsion[]>) => {
        return response;
      }),
    );
  }

   getAllWithCommon(commonTypeCode:string) {
    const options: HttpOptions = {
      path: PATH.COA_VERSION.GET_ALL_WITH_COMMON,
      url: URL_FAC,
      params:{commonTypeCode}

    };
    return this.httpClient.get<ResponseData<CoaVerrsion[]>>(options).pipe(
      map((response: ResponseData<CoaVerrsion[]>) => {
        return response;
      }),
    );
  }
}
