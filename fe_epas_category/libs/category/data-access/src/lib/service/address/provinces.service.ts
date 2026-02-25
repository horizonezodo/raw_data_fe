import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, PageResponse, ResponseData, SearchFilter } from '@mfe/service-common';
import { PATH, URL_CATEGORY } from 'category-constants';
import { Province } from '../../models';


@Injectable({
  providedIn: 'root'
})
export class ProvinceService {

  constructor(private httpClient: HttpClientService) {}

  findAll(data?: Province) {
    const options: HttpOptions = {
      path: PATH.PROVINCES.GET_ALL,
      url: URL_CATEGORY,
      body: {...data}
    };
    return this.httpClient.post<ResponseData<PageResponse<Province[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<Province[]>>) => {
        return response;
      })
    );
  };

  findOne(id: number){
    const options: HttpOptions = {
      path: PATH.PROVINCES.GET_ONE + '/' + id,
      url: URL_CATEGORY,
    };
    return this.httpClient.get<ResponseData<Province>>(options).pipe(
      map((response:ResponseData<Province>) => {
        return response;
      })
    );
  }


  create(data: Province) {
    const options: HttpOptions = {
      path: PATH.PROVINCES.CREATE,
      url: URL_CATEGORY,
      body: {...data}
    };
    return this.httpClient.post<ResponseData<Province>>(options).pipe(
      map((response: ResponseData<Province>) => {
        return response;
      })
    );
  }

  update(id: number, data: Province) {
    const options: HttpOptions = {
      path: PATH.PROVINCES.UPDATE + '/' + id,
      url: URL_CATEGORY,
      body: {...data}
    };
    return this.httpClient.post<ResponseData<Province>>(options).pipe(
      map((response: ResponseData<Province>) => {
        return response;
      })
    );
  }


  delete(id: number) {
    const options: HttpOptions = {
      path: PATH.PROVINCES.DELETE + '/' + id,
      url: URL_CATEGORY,
    };
    return this.httpClient.delete<ResponseData<Province>>(options).pipe(
      map((response: ResponseData<Province>) => {
        return response;
      })
    );
  }

  downloadExcel(data: Province, fileName: string) {
    const options: HttpOptions = {
      path: PATH.PROVINCES.DOWNLOAD_EXCEL + '/' + fileName,
      url: URL_CATEGORY,
      responseType: "blob",
      observe: 'response',
      body: {...data}
    };
    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  listProvinceCode(){
    const options: HttpOptions = {
      path: PATH.PROVINCES.LIST_PROVINCE_CODE,
      url: URL_CATEGORY,
    };
    return this.httpClient.get<ResponseData<string[]>>(options).pipe(
      map((response:ResponseData<string[]>) => {
        return response;
      })
    );
  }

  searchAll(data: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.PROVINCES.SEARCH_ALL,
      url: URL_CATEGORY,
      body: {...data}
    };
    return this.httpClient.post<ResponseData<PageResponse<Province[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<Province[]>>) => {
        return response;
      })
    );
  };

}
