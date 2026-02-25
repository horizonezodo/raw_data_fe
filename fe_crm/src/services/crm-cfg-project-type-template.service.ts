import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { URL_CRM } from '@/constants/url.constant';
import { PATH } from '@/constants/path.constant';
import { CrmCfgProjectTypeTemplate } from '@/interfaces/crm-cfg-project-type-template.interface';

@Injectable({
  providedIn: 'root',
})
export class CrmCfgProjectTypeTemplateService {
  private readonly httpClient = inject(HttpClientService);

  searchAll(params: any) {
    const options: HttpOptions = {
      path: PATH.CRM_PROJECT_TYPE_TEMPLATE.SEARCH_ALL_BY,
      url: URL_CRM,
      params: params,
    };
    return this.httpClient
      .get<ResponseData<PageResponse<CrmCfgProjectTypeTemplate[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<CrmCfgProjectTypeTemplate[]>>) => {
          return response;
        }),
      );
  }

  create(projectTypeCode: string, data: CrmCfgProjectTypeTemplate[]) {
    const options: HttpOptions = {
      path: PATH.CRM_PROJECT_TYPE_TEMPLATE.CREATE,
      url: URL_CRM,
      body: data,
      params: { projectTypeCode },
    };
    return this.httpClient.post<string>(options).pipe(
      map((response: string) => {
        return response;
      }),
    );
  }

  update(projectTypeCode: string, data: CrmCfgProjectTypeTemplate[]) {
    const options: HttpOptions = {
      path: PATH.CRM_PROJECT_TYPE_TEMPLATE.UPDATE,
      url: URL_CRM,
      body: data,
      params: { projectTypeCode },
    };
    return this.httpClient.put<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

  delete(projectTypeCode: string) {
    const options: HttpOptions = {
      path: PATH.CRM_PROJECT_TYPE_TEMPLATE.DELETE,
      url: URL_CRM,
      params: { projectTypeCode },
    };
    return this.httpClient.delete<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }
}
