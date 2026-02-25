import { Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import { InboundTransactionsModel } from '../../models';
import { map } from 'rxjs';
import { InOutTransactionModel } from '../../models/Inbox/InOutTransaction.model';

@Injectable({
  providedIn: 'root'
})
export class InboundTransactionsService{
  constructor(private httpClient: HttpClientService) {
  }

  getAll(dto : InOutTransactionModel, pageable: { page: number; size: number; sort?: string }) {
    const options: HttpOptions = {
      path: PATH.INBOX.GET_ALL,
      url: URL_BUS_COMMON,
      body: dto,
      params: {
        page: pageable.page,
        size: pageable.size
      }
    };
    return this.httpClient.post<ResponseData<InboundTransactionsModel[]>>(options).pipe(
      map((response: ResponseData<InboundTransactionsModel[]>) => {
        return response;
      })
    );
  };
}
