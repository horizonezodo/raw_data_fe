import { Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@mfe/service-common';
import { map, Observable } from 'rxjs';
import { PATH, URL_BUS_COMMON } from 'constants';
import { CrmTxnCustomerModel } from '../../models';
import { DsachQuanHeModel } from '../../models/CrmTxnCustomer/DsachQuanHe.model';

@Injectable({
  providedIn: 'root'
})
export class CrmTxnCustomerService {
  constructor(private httpClient: HttpClientService) {
  }

  startTransactionCustomer(dto : CrmTxnCustomerModel) {
    const options: HttpOptions = {
      path: PATH.TXN_CUSTOMER.CREATE,
      url: URL_BUS_COMMON,
      body: dto
    };
    return this.httpClient.post<ResponseData<CrmTxnCustomerModel[]>>(options).pipe(
      map((response: ResponseData<CrmTxnCustomerModel[]>) => {
        return response;
      })
    );
  };

  getDetail(maKhachHang : string) {
    const options: HttpOptions = {
      path: PATH.TXN_CUSTOMER.DETAIL,
      url: URL_BUS_COMMON,
      params:  { maKhachHang }
    };
    return this.httpClient.get<ResponseData<CrmTxnCustomerModel[]>>(options).pipe(
      map((response: ResponseData<CrmTxnCustomerModel[]>) => {
        return response;
      })
    );
  }

  save(dto : CrmTxnCustomerModel) {
    const options: HttpOptions = {
      path: PATH.TXN_CUSTOMER.UPDATE,
      url: URL_BUS_COMMON,
      body:  dto
    };
    return this.httpClient.post<ResponseData<CrmTxnCustomerModel[]>>(options).pipe(
      map((response: ResponseData<CrmTxnCustomerModel[]>) => {
        return response;
      })
    );
  }

  choiceTask(dto : CrmTxnCustomerModel) {
    const options: HttpOptions = {
      path: PATH.TXN_CUSTOMER.CHOICE,
      url: URL_BUS_COMMON,
      body:  dto
    };
    return this.httpClient.post<ResponseData<CrmTxnCustomerModel[]>>(options).pipe(
      map((response: ResponseData<CrmTxnCustomerModel[]>) => {
        return response;
      })
    );
  }

  registerCustomer(dto : CrmTxnCustomerModel){
    const options: HttpOptions = {
      path: PATH.TXN_CUSTOMER.REGISTER,
      url: URL_BUS_COMMON,
      body:  dto,
      responseType: 'blob',
      observe: 'response'
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }
}
