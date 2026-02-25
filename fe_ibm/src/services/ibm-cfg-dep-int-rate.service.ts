import { IbmCfgDepIntRateDTO, IbmCfgDepIntRateSearch } from '@/interfaces/ibm-cfg-dep-int-rate';

import { PATH } from '@/constants/path.constant';
import { URL_IBM } from '@/constants/url.constant';

import { inject, Injectable } from '@angular/core';
import {
  ExportExcelRequest,
  HttpClientService,
  HttpOptions,
  HttpResponse,
  ResponseData,
} from '@epas/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class IbmCfgDepIntRateService {
  private readonly httpClient = inject(HttpClientService);

  getAll(): Observable<ResponseData<IbmCfgDepIntRateSearch[]>> {
    const options: HttpOptions = {
      path: PATH.CFG_DEP_INT_RATE.GET_ALL,
      url: URL_IBM,
    };

    return this.httpClient.get<ResponseData<IbmCfgDepIntRateSearch[]>>(options);
  }

  create(data: IbmCfgDepIntRateDTO): Observable<ResponseData<IbmCfgDepIntRateDTO[]>> {
    const options: HttpOptions = {
      path: PATH.CFG_DEP_INT_RATE.CREATE,
      url: URL_IBM,
      body: data,
    };

    return this.httpClient.post<ResponseData<IbmCfgDepIntRateDTO[]>>(options);
  }

  update(data: IbmCfgDepIntRateDTO, id: number): Observable<ResponseData<IbmCfgDepIntRateDTO[]>> {
    const options: HttpOptions = {
      path: `${PATH.CFG_DEP_INT_RATE.UPDATE}/${id}`,
      url: URL_IBM,
      body: data,
    };

    return this.httpClient.put<ResponseData<IbmCfgDepIntRateDTO[]>>(options);
  }

  delete(id: number): Observable<ResponseData<void>> {
    const options: HttpOptions = {
      path: `${PATH.CFG_DEP_INT_RATE.DELETE}/${id}`,
      url: URL_IBM,
    };

    return this.httpClient.delete<ResponseData<void>>(options);
  }

  getDetail(id: number): Observable<ResponseData<IbmCfgDepIntRateDTO>> {
    const options: HttpOptions = {
      path: `${PATH.CFG_DEP_INT_RATE.DETAIL}/${id}`,
      url: URL_IBM,
    };

    return this.httpClient.get<ResponseData<IbmCfgDepIntRateDTO>>(options);
  }

  downloadExcel(data: ExportExcelRequest, fileName: string): Observable<HttpResponse<Blob>> {
    const options: HttpOptions = {
      path: `${PATH.CFG_DEP_INT_RATE.EXPORT_EXCEL}/${fileName}`,
      url: URL_IBM,
      responseType: 'blob',
      observe: 'response',
      body: data,
    };

    return this.httpClient.post<HttpResponse<Blob>>(options);
  }
}
