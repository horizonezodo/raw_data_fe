import {
  HrmCfgOrgUnitSearch,
  HrmCfgOrgUnit,
  OrgUnitOptions,
} from '@/interfaces/org-unit.interface';

import { PATH } from '@/constants/path.constant';
import { URL_HRM } from '@/constants/url.constant';

import { inject, Injectable } from '@angular/core';
import {
  ExportExcelRequest,
  HttpClientService,
  HttpOptions,
  HttpResponse,
  ResponseData,
} from '@epas/core';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class HrmCfgOrgUnitService {
  private readonly httpClient = inject(HttpClientService);

  getAll(): Observable<ResponseData<HrmCfgOrgUnitSearch[]>> {
    const options: HttpOptions = {
      path: PATH.ORG_UNIT.GET_ALL,
      url: URL_HRM,
    };

    return this.httpClient.get<ResponseData<HrmCfgOrgUnitSearch[]>>(options);
  }

  create(data: HrmCfgOrgUnit): Observable<ResponseData<HrmCfgOrgUnit[]>> {
    const options: HttpOptions = {
      path: PATH.ORG_UNIT.CREATE,
      url: URL_HRM,
      body: data,
    };

    return this.httpClient.post<ResponseData<HrmCfgOrgUnit[]>>(options);
  }

  update(data: HrmCfgOrgUnit, id: number): Observable<ResponseData<HrmCfgOrgUnit[]>> {
    const options: HttpOptions = {
      path: `${PATH.ORG_UNIT.UPDATE}/${id}`,
      url: URL_HRM,
      body: data,
    };

    return this.httpClient.put<ResponseData<HrmCfgOrgUnit[]>>(options);
  }

  delete(id: number): Observable<ResponseData<void>> {
    const options: HttpOptions = {
      path: `${PATH.ORG_UNIT.DELETE}/${id}`,
      url: URL_HRM,
    };

    return this.httpClient.delete<ResponseData<void>>(options);
  }

  getDetail(id: number): Observable<ResponseData<HrmCfgOrgUnit>> {
    const options: HttpOptions = {
      path: `${PATH.ORG_UNIT.DETAIL}/${id}`,
      url: URL_HRM,
    };

    return this.httpClient.get<ResponseData<HrmCfgOrgUnit>>(options);
  }

  downloadExcel(data: ExportExcelRequest, fileName: string): Observable<HttpResponse<Blob>> {
    const options: HttpOptions = {
      path: `${PATH.ORG_UNIT.EXPORT_EXCEL}/${fileName}`,
      url: URL_HRM,
      responseType: 'blob',
      observe: 'response',
      body: data,
    };

    return this.httpClient.post<HttpResponse<Blob>>(options);
  }

  getOptions() {
    const options: HttpOptions = {
      path: PATH.ORG_UNIT.GET_OPTIONS,
      url: URL_HRM,
    };
    return this.httpClient.get<ResponseData<OrgUnitOptions[]>>(options).pipe(
      map((response: ResponseData<OrgUnitOptions[]>) => {
        return response;
      }),
    );
  }
}
