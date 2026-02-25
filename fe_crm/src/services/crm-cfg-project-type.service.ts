import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { URL_CRM } from '@/constants/url.constant';
import { PATH } from '@/constants/path.constant';
import { CrmCfgProjectType } from '@/interfaces/crm-cfg-project-type.interface';

@Injectable({
  providedIn: 'root',
})
export class CrmCfgProjectTypeService {
  private readonly httpClient = inject(HttpClientService);

  searchAll(params: any) {
    const options: HttpOptions = {
      path: PATH.CRM_PROJECT_TYPE.SEARCH_ALL,
      url: URL_CRM,
      params: params,
    };
    return this.httpClient.get<ResponseData<PageResponse<CrmCfgProjectType[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<CrmCfgProjectType[]>>) => {
        return response;
      }),
    );
  }

  downloadExcel(keyword: string, fileName: string, labels: string[]) {
    const options: HttpOptions = {
      path: PATH.CRM_PROJECT_TYPE.DOWNLOAD_EXCEL,
      url: URL_CRM,
      responseType: 'blob',
      observe: 'response',
      params: { keyword, fileName },
    };
    return this.httpClient.get<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

  create(data: CrmCfgProjectType) {
    const options: HttpOptions = {
      path: PATH.CRM_PROJECT_TYPE.CREATE,
      url: URL_CRM,
      body: { ...data },
    };
    return this.httpClient.post<string>(options).pipe(
      map((response: string) => {
        return response;
      }),
    );
  }
  update(id: number, data: CrmCfgProjectType) {
    const options: HttpOptions = {
      path: PATH.CRM_PROJECT_TYPE.UPDATE + '/' + id,
      url: URL_CRM,
      body: { ...data },
    };
    return this.httpClient.put<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

  getDetail(id: number) {
    const options: HttpOptions = {
      path: PATH.CRM_PROJECT_TYPE.GET_DETAIL + '/' + id,
      url: URL_CRM,
    };
    return this.httpClient.get<CrmCfgProjectType>(options).pipe(
      map((response: CrmCfgProjectType) => {
        return response;
      }),
    );
  }
  delete(id: number) {
    const options: HttpOptions = {
      path: PATH.CRM_PROJECT_TYPE.DELETE + '/' + id,
      url: URL_CRM,
    };
    return this.httpClient.delete<CrmCfgProjectType[]>(options).pipe(
      map((response: CrmCfgProjectType[]) => {
        return response;
      }),
    );
  }

  checkExist(projectTypeCode: string) {
    const options: HttpOptions = {
      path: PATH.CRM_PROJECT_TYPE.CHECK_EXIST,
      url: URL_CRM,
      params: { projectTypeCode },
    };
    return this.httpClient.get<boolean>(options).pipe(
      map((response: boolean) => {
        return response;
      }),
    );
  }
}
