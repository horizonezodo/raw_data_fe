import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
} from '@mfe/service-common';
import { PATH, URL_CATEGORY } from 'category-constants';
import { CtgCfgInterestRateDtlModel } from '../../models';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CtgCfgInterestRateDtlService {
  constructor(private httpClient: HttpClientService) {}

  //   searchAll(data: any) {
  //     const options: HttpOptions = {
  //       path: PATH.CTG_CFG_INTEREST_RATE.SEARCH,
  //       url: URL_CATEGORY,
  //       params: data,
  //     };
  //     return this.httpClient
  //       .get<ResponseData<PageResponse<CtgCfgInterestRateModel[]>>>(options)
  //       .pipe(
  //         map(
  //           (response: ResponseData<PageResponse<CtgCfgInterestRateModel[]>>) => {
  //             return response;
  //           }
  //         )
  //       );
  //   }

  //   downloadExcel(keyword: string, fileName: string, labels: string[]) {
  //     const options: HttpOptions = {
  //       path:
  //         PATH.CTG_CFG_INTEREST_RATE.EXPORT_EXCEL +
  //         '/' +
  //         fileName +
  //         '?keyword=' +
  //         keyword,
  //       url: URL_CATEGORY,
  //       responseType: 'blob',
  //       observe: 'response',
  //       body: labels,
  //     };
  //     return this.httpClient.post<any>(options).pipe(
  //       map((response: any) => {
  //         return response;
  //       })
  //     );
  //   }

  create(data: CtgCfgInterestRateDtlModel[]) {
    console.log(data)
    const options: HttpOptions = {
      path: PATH.CTG_CFG_INTEREST_RATE_DTL.CREATE,
      url: URL_CATEGORY,
      body: [ ...data ],
    };
    console.log("option truyền: ", options);
    
    return this.httpClient.post<String>(options).pipe(
      map((response: String) => {
        
        return response;
      })
    );
  }
  
  update(data: CtgCfgInterestRateDtlModel[]) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_INTEREST_RATE_DTL.UPDATE,
      url: URL_CATEGORY,
      body: [ ...data ],
    };
    return this.httpClient.put<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  getDetail(data: any) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_INTEREST_RATE_DTL.GET_DETAIL,
      url: URL_CATEGORY,
      params: data,
    };
    return this.httpClient
      .get<ResponseData<PageResponse<CtgCfgInterestRateDtlModel[]>>>(options)
      .pipe(
        map(
          (
            response: ResponseData<PageResponse<CtgCfgInterestRateDtlModel[]>>
          ) => {
            return response;
          }
        )
      );
  }
  delete(interestCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_INTEREST_RATE_DTL.DELETE,
      url: URL_CATEGORY,
      params: { interestCode: interestCode },
    };
    return this.httpClient.delete<void>(options).pipe(
      map((response: void) => {
        return response;
      })
    );
  }
  deleteById(id:number){
     const options: HttpOptions = {
      path: PATH.CTG_CFG_INTEREST_RATE_DTL.DELETE_BY_ID,
      url: URL_CATEGORY,
      params: { id: id },
    };
    return this.httpClient.delete<void>(options).pipe(
      map((response: void) => {
        return response;
      })
    );
  }

  getAll(data:any){
    const options: HttpOptions = {
      path: PATH.CTG_CFG_INTEREST_RATE_DTL.GET_ALL,
      url: URL_CATEGORY,
      params:data
    };
    return this.httpClient.get<ResponseData<CtgCfgInterestRateDtlModel[]>>(options).pipe(
      map((response: ResponseData<CtgCfgInterestRateDtlModel[]>) => {
        return response;
      })
    );
  }
}
