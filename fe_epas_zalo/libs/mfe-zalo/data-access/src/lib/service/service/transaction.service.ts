import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, PageResponse, ResponseData, SearchFilter } from '@mfe/service-common';
import { PATH, URL_ZALO } from "mfe-zalo/constant";
import { Transaction, TransactionSearch } from "../../models";

@Injectable({
  providedIn: 'root'
})
export class TransactionService {
  constructor(private httpClient: HttpClientService) { }

  findAll(data?: TransactionSearch) {
    const options: HttpOptions = {
      path: PATH.TRANSACTION.GET_ALL,
      url: URL_ZALO,
      body: { ...data }
    };
    return this.httpClient.post<ResponseData<PageResponse<Transaction[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<Transaction[]>>) => response)
    );
  };

  searchAll(data?: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.TRANSACTION.SEARCH_ALL,
      url: URL_ZALO,
      body: { ...data }
    };
    return this.httpClient.post<ResponseData<PageResponse<Transaction[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<Transaction[]>>) => response)
    );
  };


  downloadExcel(data: TransactionSearch, fileName: string) {
    const options: HttpOptions = {
      path: PATH.TRANSACTION.DOWNLOAD_EXCEL + '/' + fileName,
      url: URL_ZALO,
      responseType: "blob",
      observe: 'response',
      body: { ...data }
    };
    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }
}
