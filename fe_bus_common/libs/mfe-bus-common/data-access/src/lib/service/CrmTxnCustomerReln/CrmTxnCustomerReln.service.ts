import { Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import { DsachQuanHeModel } from '../../models/CrmTxnCustomer/DsachQuanHe.model';
import { map } from 'rxjs';
import { CrmTxnCustomerRelnModel } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class CrmTxnCustomerRelnService {
  constructor(private httpClient: HttpClientService) {
  }

  getData(customerCode : string) {
    const options: HttpOptions = {
      path: PATH.TXN_CUSTOMER_RELN.GET_DATA,
      url: URL_BUS_COMMON,
      params:  { customerCode }
    };
    return this.httpClient.get<ResponseData<DsachQuanHeModel[]>>(options).pipe(
      map((response: ResponseData<DsachQuanHeModel[]>) => {
        return response;
      })
    );
  }

  create(dto : CrmTxnCustomerRelnModel) {
    const options: HttpOptions = {
      path: PATH.TXN_CUSTOMER_RELN.CREATE,
      url: URL_BUS_COMMON,
      body: dto
    };
    return this.httpClient.post<ResponseData<CrmTxnCustomerRelnModel[]>>(options).pipe(
      map((response: ResponseData<CrmTxnCustomerRelnModel[]>) => {
        return response;
      })
    );
  }

  delete(relatedCustomerCode : string) {
    const options: HttpOptions = {
      path: PATH.TXN_CUSTOMER_RELN.DELETE,
      url: URL_BUS_COMMON,
      params: {relatedCustomerCode}
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }
}
