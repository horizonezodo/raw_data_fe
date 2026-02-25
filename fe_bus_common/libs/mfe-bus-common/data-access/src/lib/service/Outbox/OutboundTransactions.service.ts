import { Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@mfe/service-common';
import { InOutTransactionModel } from '../../models/Inbox/InOutTransaction.model';

import { InboundTransactionsModel, OutboundTransactionsModel } from '../../models';
import { map } from 'rxjs';
import { PATH, URL_BUS_COMMON } from 'constants';

@Injectable({
  providedIn: 'root'
})
export class OutboundTransactionsService{
  constructor(private httpClient: HttpClientService) {
  }

  getAll(dto : InOutTransactionModel, pageable: { page: number; size: number; sort?: string }) {
    const options: HttpOptions = {
      path: PATH.OUTBOX.GET_ALL,
      url: URL_BUS_COMMON,
      body: dto,
      params: {
        page: pageable.page,
        size: pageable.size
      }
    };
    return this.httpClient.post<ResponseData<OutboundTransactionsModel[]>>(options).pipe(
      map((response: ResponseData<OutboundTransactionsModel[]>) => {
        return response;
      })
    );
  };
}
