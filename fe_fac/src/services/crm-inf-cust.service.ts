import { PATH } from '@/constants/path.constant';
import { URL_FAC } from '@/constants/url.constant';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { map } from 'rxjs';
import { CrmInfCust } from '@/interfaces/crm-inf-cust.interface';

@Injectable({
  providedIn: 'root',
})
export class CrmInfCustService {
  private readonly httpClient = inject(HttpClientService);

  getAll(params: any) {
    const options: HttpOptions = {
      path: PATH.CRM_INF_CUST.GET_ALL,
      url: URL_FAC,
      params: params,
    };
    return this.httpClient.get<ResponseData<PageResponse<CrmInfCust[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<CrmInfCust[]>>) => {
        return response;
      }),
    );
  }
}
