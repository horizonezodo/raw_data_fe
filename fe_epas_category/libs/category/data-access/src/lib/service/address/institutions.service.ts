import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, PageResponse, ResponseData, SearchFilter } from '@mfe/service-common';
import { PATH, URL_CATEGORY } from 'category-constants';
import { Institution } from '../../models';



@Injectable({
  providedIn: 'root'
})
export class InstitutionService {

  constructor(private httpClient: HttpClientService) {}


  findAll(data?: Institution) {
    const options: HttpOptions = {
      path: PATH.INSTITUTIONS.GET_ALL,
      url: URL_CATEGORY,
      body: {...data}
    };
    return this.httpClient.post<ResponseData<PageResponse<Institution[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<Institution[]>>) => {
        return response;
      })
    );
  };

  findOne(id: number){
    const options: HttpOptions = {
      path: PATH.INSTITUTIONS.GET_ONE + '/' + id,
      url: URL_CATEGORY,
    };
    return this.httpClient.get<ResponseData<Institution>>(options).pipe(
      map((response:ResponseData<Institution>) => {
        return response;
      })
    );
  }


  create(data: Institution) {
    const options: HttpOptions = {
      path: PATH.INSTITUTIONS.CREATE,
      url: URL_CATEGORY,
      body: {...data}
    };
    return this.httpClient.post<ResponseData<Institution>>(options).pipe(
      map((response: ResponseData<Institution>) => {
        return response;
      })
    );
  }

  update(id: number, data: Institution) {
    const options: HttpOptions = {
      path: PATH.INSTITUTIONS.UPDATE + '/' + id,
      url: URL_CATEGORY,
      body: {...data}
    };
    return this.httpClient.put<ResponseData<Institution>>(options).pipe(
      map((response: ResponseData<Institution>) => {
        return response;
      })
    );
  }


  delete(id: number) {
    const options: HttpOptions = {
      path: PATH.INSTITUTIONS.DELETE + '/' + id,
      url: URL_CATEGORY,
    };
    return this.httpClient.delete<ResponseData<Institution>>(options).pipe(
      map((response: ResponseData<Institution>) => {
        return response;
      })
    );
  }

  downloadExcel(data: Institution, fileName: string) {
    const options: HttpOptions = {
      path: PATH.INSTITUTIONS.DOWNLOAD_EXCEL + '/' + fileName,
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

  searchAll(data: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.INSTITUTIONS.SEARCH_ALL,
      url: URL_CATEGORY,
      body: {...data}
    };
    return this.httpClient.post<ResponseData<PageResponse<Institution[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<Institution[]>>) => {
        return response;
      })
    );
  };

}
