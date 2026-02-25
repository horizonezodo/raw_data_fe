import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { PATH } from '@/constants/path.constant';
import { URL_CRM } from '@/constants/url.constant';
import { CustRelnDto } from '@/interfaces/crm-txn-cust-reln.interface';

@Injectable({
  providedIn: 'root',
})
export class CrmTxnCustRelnService {
  private readonly httpClient = inject(HttpClientService);

  getAllRelationsDKKH(
    customerCode: string,
    processInstanceCode: string,
    pageable?: any,
  ) {
    const options: HttpOptions = {
      path: PATH.CRM_TXN_CUST_RELN.GET_ALL,
      params: { customerCode, processInstanceCode, ...pageable },
      url: URL_CRM,
    };
    return this.httpClient
      .post<ResponseData<PageResponse<CustRelnDto[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<CustRelnDto[]>>) => {
          return response;
        }),
      );
  }
}

