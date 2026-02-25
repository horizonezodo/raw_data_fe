import { PATH } from '@/constants/path.constant';
import { URL_CRM } from '@/constants/url.constant';
import { ProfileSearch, Profile, ListAreas, CustomerType } from '@/interfaces/profile.interface';
import { Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  constructor(private readonly httpClient: HttpClientService) {}

  getAll(data?: ProfileSearch) {
    const options: HttpOptions = {
      path: PATH.PROFILE.GET_ALL,
      url: URL_CRM,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<PageResponse<Profile[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<Profile[]>>) => {
        return response;
      }),
    );
  }

  searchAvanced(data?: ProfileSearch) {
    const options: HttpOptions = {
      path: PATH.PROFILE.SEARCH_ADVANCED,
      url: URL_CRM,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<PageResponse<Profile[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<Profile[]>>) => {
        return response;
      }),
    );
  }

  downloadExcel(data: ProfileSearch, fileName: string) {
    const options: HttpOptions = {
      path: PATH.PROFILE.DOWNLOAD_EXCEL + '/' + fileName,
      url: URL_CRM,
      responseType: 'blob',
      observe: 'response',
      body: { ...data },
    };
    return this.httpClient.post(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

  listAreas(orgCode?: string) {
    const options: HttpOptions = {
      path: PATH.PROFILE.LIST_AREAS,
      url: URL_CRM,
      ...(orgCode ? { params: { orgCode } } : {}),
    };
    return this.httpClient.get<ResponseData<ListAreas[]>>(options).pipe(
      map((response: ResponseData<ListAreas[]>) => {
        return response;
      }),
    );
  }

  listCustomerType() {
    const options: HttpOptions = {
      path: PATH.PROFILE.LIST_CUSTOMER_TYPE,
      url: URL_CRM,
      params: {
        commonTypeCode: 'CM007'
      }
    };
    return this.httpClient.get<ResponseData<CustomerType>>(options).pipe(
      map((response: ResponseData<CustomerType>) => {
        return response;
      }),
    );
  }
}
