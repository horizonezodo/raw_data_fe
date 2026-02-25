import { PATH } from '@/constants/path.constant';
import { URL_FAC } from '@/constants/url.constant';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FacCfgAccStructureService {
  private readonly httpClient = inject(HttpClientService);

  getStructure(structureCode: string) {
    const options: HttpOptions = {
      path: PATH.FAC_CFG_ACC_STRUCTURE.GET_STRUCRE,
      url: URL_FAC,
      params: {
        structureCode,
      },
    };
    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      }),
    );
  }
}
