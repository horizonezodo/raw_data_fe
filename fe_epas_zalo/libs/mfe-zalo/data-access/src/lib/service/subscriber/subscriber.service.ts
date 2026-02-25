import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, PageResponse, ResponseData, SearchFilter } from '@mfe/service-common';
import { PATH, URL_ZALO } from "mfe-zalo/constant";
import { Subscriber, SubscriberSearch } from "../../models";



@Injectable({
  providedIn: 'root'
})
export class SubscriberService {

  constructor(private httpClient: HttpClientService) { }

  findAll(data?: any) {
    const options: HttpOptions = {
      path: PATH.SUBSCRIBER.GET_ALL,
      url: URL_ZALO,
      body: { ...data }
    };
    return this.httpClient.post<ResponseData<PageResponse<Subscriber[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<Subscriber[]>>) => {
        return response;
      })
    );
  };

  searchAll(data?: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.SUBSCRIBER.SEARCH_ALL,
      url: URL_ZALO,
      body: { ...data }
    };
    return this.httpClient.post<ResponseData<PageResponse<Subscriber[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<Subscriber[]>>) => {
        return response;
      })
    );
  };


  listTenDvi() {
    const options: HttpOptions = {
      path: PATH.SUBSCRIBER.LIST_TEN_DVI,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  listZoaID(maDvi: string) {
    const options: HttpOptions = {
      path: PATH.SUBSCRIBER.LIST_ZOA_ID,
      url: URL_ZALO,
      params: {
        maDvi: maDvi
      }

    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  listTenGoiDvu() {
    const options: HttpOptions = {
      path: PATH.SUBSCRIBER.LIST_TEN_GOI_DVU,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  listTThaiNvu() {
    const options: HttpOptions = {
      path: PATH.SUBSCRIBER.LIST_TTHAI_NVU,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }




  create(data: Subscriber) {
    const options: HttpOptions = {
      path: PATH.SUBSCRIBER.CREATE,
      url: URL_ZALO,
      body: { ...data }
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  update(maThueBao: string, data: Subscriber) {
    const options: HttpOptions = {
      path: PATH.SUBSCRIBER.UPDATE + '/' + maThueBao,
      url: URL_ZALO,
      body: { ...data }
    };
    return this.httpClient.put<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  stop(maThueBao: string) {
    const options: HttpOptions = {
      path: PATH.SUBSCRIBER.STOP + '/' + maThueBao,
      url: URL_ZALO,
    };
    return this.httpClient.put<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  delete(maThueBao: string) {
    const options: HttpOptions = {
      path: PATH.SUBSCRIBER.DELETE + '/' + maThueBao,
      url: URL_ZALO
    };
    return this.httpClient.delete<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  downloadExcel(data: SubscriberSearch, fileName: string) {
    const options: HttpOptions = {
      path: PATH.SUBSCRIBER.DOWNLOAD_EXCEL + '/' + fileName,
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
