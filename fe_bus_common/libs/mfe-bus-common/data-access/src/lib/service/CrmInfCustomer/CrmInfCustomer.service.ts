import { Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import { map } from 'rxjs';
import { CrmInfCustomerModel } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class CrmInfCustomerService {
  constructor(private httpClient: HttpClientService) {
  }

  getData(keyword : string, pageable: { page: number; size: number; sort?: string }) {
    const options: HttpOptions = {
      path: PATH.INF_CUSTOMER.GET_ALL,
      url: URL_BUS_COMMON,
      params: {
        keyword : keyword,
        page: pageable.page,
        size: pageable.size
      }
    };
    return this.httpClient.get<ResponseData<CrmInfCustomerModel[]>>(options).pipe(
      map((response: ResponseData<CrmInfCustomerModel[]>) => {
        return response;
      })
    );
  }
}
