import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { Tenant } from '@/interfaces/tenant.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';

@Injectable({
  providedIn: 'root',
})
export class TenantService {
  private readonly httpClient = inject(HttpClientService);

  search(params?: any) {
    const options: HttpOptions = {
      path: PATH.TENANT.SEARCH_ALL,
      url: URL_COMMON,
      params: params,
    };
    return this.httpClient.get<ResponseData<PageResponse<Tenant[]>>>(options);
  }

  getDetail(id: number) {
    const options: HttpOptions = {
      path: PATH.TENANT.GET_DETAIL + '/' + id,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<Tenant>>(options);
  }

  create(data: Tenant) {
    const options: HttpOptions = {
      path: PATH.TENANT.CREATE,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<string>>(options);
  }

  update(data: Tenant, id: number) {
    const options: HttpOptions = {
      path: PATH.TENANT.UPDATE + '/' + id,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.put<ResponseData<void>>(options);
  }

  delete(id: number) {
    const options: HttpOptions = {
      path: PATH.TENANT.DELETE + '/' + id,
      url: URL_COMMON,
    };
    return this.httpClient.delete<ResponseData<void>>(options);
  }
}