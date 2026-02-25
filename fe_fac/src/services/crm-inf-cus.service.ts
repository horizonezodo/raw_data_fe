import { PATH } from '@/constants/path.constant';
import { URL_FAC } from '@/constants/url.constant';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CrmInfCusService {
  private readonly httpClient = inject(HttpClientService);

  getList(data: any) {
    const options: HttpOptions = {
      path: PATH.CRM.GET,
      url: URL_FAC,
      params: {
        data,
      },
    };
    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      }),
    );
  }
}
