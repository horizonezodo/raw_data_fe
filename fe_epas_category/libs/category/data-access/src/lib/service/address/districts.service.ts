import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, PageResponse, ResponseData, SearchFilter } from '@mfe/service-common';
import { PATH, URL_CATEGORY } from 'category-constants';
import { District } from '../../models';


@Injectable({
  providedIn: 'root'
})
export class DistrictsService {

  constructor(private httpClient: HttpClientService) {}

  findAll(data?: District) {
    const options: HttpOptions = {
      path: PATH.DISTRICTS.GET_ALL,
      url: URL_CATEGORY,
      body: {...data}
    };
    return this.httpClient.post<ResponseData<PageResponse<District[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<District[]>>) => {
        return response;
      })
    );
  };

  findOne(id: number){
    const options: HttpOptions = {
      path: PATH.DISTRICTS.GET_ONE + '/' + id,
      url: URL_CATEGORY,
    };
    return this.httpClient.get<ResponseData<District>>(options).pipe(
      map((response:ResponseData<District>) => {
        return response;
      })
    );
  }


  create(data: District) {
    const options: HttpOptions = {
      path: PATH.DISTRICTS.CREATE,
      url: URL_CATEGORY,
      body: {...data}
    };
    return this.httpClient.post<ResponseData<District>>(options).pipe(
      map((response: ResponseData<District>) => {
        return response;
      })
    );
  }

  update(id: number, data: District) {
    const options: HttpOptions = {
      path: PATH.DISTRICTS.UPDATE + '/' + id,
      url: URL_CATEGORY,
      body: {...data}
    };
    return this.httpClient.put<ResponseData<District>>(options).pipe(
      map((response: ResponseData<District>) => {
        return response;
      })
    );
  }


  delete(id: number) {
    const options: HttpOptions = {
      path: PATH.DISTRICTS.DELETE + '/' +id,
      url: URL_CATEGORY,
    };
    return this.httpClient.delete<ResponseData<District>>(options).pipe(
      map((response: ResponseData<District>) => {
        return response;
      })
    );
  }

  downloadExcel(data: District, fileName: string) {
    const options: HttpOptions = {
      path: PATH.DISTRICTS.DOWNLOAD_EXCEL + '/' + fileName,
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

  listDistrictCode(){
    const options: HttpOptions = {
      path: PATH.DISTRICTS.LIST_DISTRICT_CODE,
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
      path: PATH.DISTRICTS.SEARCH_ALL,
      url: URL_CATEGORY,
      body: {...data}
    };
    return this.httpClient.post<ResponseData<PageResponse<District[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<District[]>>) => {
        return response;
      })
    );
  };


}
