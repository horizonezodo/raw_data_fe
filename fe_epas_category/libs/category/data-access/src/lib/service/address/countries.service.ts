import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, PageResponse, ResponseData, SearchFilter } from '@mfe/service-common';
import { PATH, URL_CATEGORY } from 'category-constants';
import { Country } from '../../models';


@Injectable({
  providedIn: 'root'
})
export class CountriesService {

  constructor(private httpClient: HttpClientService) {}

  findAll(data?: Country) {
    const options: HttpOptions = {
      path: PATH.COUNTRIES.GET_ALL,
      url: URL_CATEGORY,
      body: {...data}
    };
    return this.httpClient.post<ResponseData<PageResponse<Country[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<Country[]>>) => {
        return response;
      })
    );
  };

  findOne(id: number){
    const options: HttpOptions = {
      path: PATH.COUNTRIES.GET_ONE + '/' + id,
      url: URL_CATEGORY,
    };
    return this.httpClient.get<ResponseData<Country>>(options).pipe(
      map((response:ResponseData<Country>) => {
        return response;
      })
    );
  }


  create(data: Country) {
    const options: HttpOptions = {
      path: PATH.COUNTRIES.CREATE,
      url: URL_CATEGORY,
      body: {...data}
    };
    return this.httpClient.post<ResponseData<Country>>(options).pipe(
      map((response: ResponseData<Country>) => {
        return response;
      })
    );
  }

  update(id: number, data: Country) {
    const options: HttpOptions = {
      path: PATH.COUNTRIES.UPDATE + '/' + id,
      url: URL_CATEGORY,
      body: {...data}
    };
    return this.httpClient.put<ResponseData<Country>>(options).pipe(
      map((response: ResponseData<Country>) => {
        return response;
      })
    );
  }


  delete(id: number) {
    const options: HttpOptions = {
      path: PATH.COUNTRIES.DELETE + '/' + id,
      url: URL_CATEGORY
    };
    return this.httpClient.delete<ResponseData<Country>>(options).pipe(
      map((response: ResponseData<Country>) => {
        return response;
      })
    );
  }

  downloadExcel(data: Country, fileName: string) {
    const options: HttpOptions = {
      path: PATH.COUNTRIES.DOWNLOAD_EXCEL + '/' + fileName,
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

  listCountryCode(){
    const options: HttpOptions = {
      path: PATH.COUNTRIES.LIST_COUNTRY_CODE,
      url: URL_CATEGORY,
    };
    return this.httpClient.get<ResponseData<string[]>>(options).pipe(
      map((response:ResponseData<string[]>) => {
        return response;
      })
    );
  }

  searchAll(data?: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.COUNTRIES.SEARCH_ALL,
      url: URL_CATEGORY,
      body: {...data}
    };
    return this.httpClient.post<ResponseData<PageResponse<Country[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<Country[]>>) => {
        return response;
      })
    );
  };

}
