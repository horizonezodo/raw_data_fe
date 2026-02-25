import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { URL_LOAN } from '@/constants/url.constants';
import { PATH } from '@/constants/path.constants';
import { Loan, LoanSearch } from '@/interfaces/loan-management.interface';

@Injectable({
  providedIn: 'root'
})
export class LnmInfLoanReqService {
  constructor(private readonly httpClient: HttpClientService) { }

  getAllLoanInf(data?: LoanSearch) {
    const options: HttpOptions = {
      path: PATH.LOAN.GET_ALL,
      url: URL_LOAN,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<Loan[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<Loan[]>>) => {
          return response;
        })
      );
  }

  downloadExcel(fileName: string, filter: any) {
    const options: HttpOptions = {
      path: PATH.LOAN.DOWNLOAD_EXCEL + '/' + fileName,
      url: URL_LOAN,
      responseType: 'blob',
      observe: 'response',
      body: { ...filter },
    };
    return this.httpClient.post(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }
}
