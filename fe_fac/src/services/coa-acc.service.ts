import { CoaAccFilter } from './../interfaces/coa-acc-filter.interface';

import { PATH } from '@/constants/path.constant';
import { URL_FAC } from '@/constants/url.constant';
import { CoaAcc, CoaAccRes } from '@/interfaces/coa-acc.interface';

import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CoaAccService {
  private readonly httpClient = inject(HttpClientService);

  getAll() {
    const options: HttpOptions = {
      path: PATH.COA_ACC.GET_ALL,
      url: URL_FAC,
    };
    return this.httpClient.get<ResponseData<CoaAccRes[]>>(options).pipe(
      map((response: ResponseData<CoaAccRes[]>) => {
        return response;
      }),
    );
  }

  search(data: CoaAccFilter, pageable: { page: number; size: number }) {
    const options: HttpOptions = {
      path: PATH.COA_ACC.SEARCH,
      url: URL_FAC,
      params: {
        page: pageable.page,
        size: pageable.size,
      },
      body: data,
    };
    return this.httpClient.post<ResponseData<PageResponse<any>>>(options).pipe(
      map((response: ResponseData<PageResponse<any>>) => {
        return response;
      }),
    );
  }

  create(data: CoaAcc) {
    const options: HttpOptions = {
      path: PATH.COA_ACC.CREATE,
      url: URL_FAC,
      body: data,
    };
    return this.httpClient.post<ResponseData<CoaAcc[]>>(options).pipe(
      map((response: ResponseData<CoaAcc[]>) => {
        return response;
      }),
    );
  }

  update(data: CoaAcc, id: number) {
    const options: HttpOptions = {
      path: PATH.COA_ACC.UPDATE + '/' + id,
      url: URL_FAC,
      body: data,
    };
    return this.httpClient.put<ResponseData<CoaAcc[]>>(options).pipe(
      map((response: ResponseData<CoaAcc[]>) => {
        return response;
      }),
    );
  }

  delete(id: number) {
    const options: HttpOptions = {
      path: PATH.COA_ACC.DELETE + '/' + id,
      url: URL_FAC,
    };
    return this.httpClient.delete<ResponseData<CoaAcc[]>>(options).pipe(
      map((response: ResponseData<CoaAcc[]>) => {
        return response;
      }),
    );
  }

  getDetail(id: number) {
    const options: HttpOptions = {
      path: PATH.COA_ACC.DETAIL + '/' + id,
      url: URL_FAC,
    };
    return this.httpClient.get<ResponseData<CoaAcc>>(options).pipe(
      map((response: ResponseData<CoaAcc>) => {
        return response;
      }),
    );
  }

  exportExcel(fileName: string, isInternals: string[]) {
    const options: HttpOptions = {
      path: PATH.COA_ACC.EXPORT_EXCEL,
      url: URL_FAC,
      responseType: 'blob',
      observe: 'response',
      params: {
        fileName: fileName,
        isInternals,
      },
    };
    return this.httpClient.post(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

  getAllByIsInternal(isInternal?: string, accCoaCode?: string) {
    const cleanParams: any = {
      isInternal,
    };
    if (accCoaCode != null && accCoaCode !== '' && accCoaCode !== undefined) {
      cleanParams.accCoaCode = accCoaCode;
    }
    const options: HttpOptions = {
      path: PATH.COA_ACC.GET_ALL_BY_IS_INTERNAL,
      url: URL_FAC,
      params: cleanParams,
    };

    return this.httpClient.get<ResponseData<CoaAccRes[]>>(options).pipe(map((res) => res));
  }

  getByAccCoaCodeAndIsInternal(accCoaCode: string,isInternal:string) {
    const options: HttpOptions = {
      path: PATH.COA_ACC.GET_BY_PARENT_CODE,
      url: URL_FAC,
      params: { accCoaCode ,isInternal},
    };

    return this.httpClient.get<ResponseData<CoaAccRes>>(options).pipe(map((res) => res));
  }
}
