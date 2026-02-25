import { PATH } from '@/constants/path.constant';
import { URL_FAC } from '@/constants/url.constant';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';
import { AcctEntryTree, BusModule, BusModuleProcessType } from '@/interfaces/bus-module.interface';

@Injectable({
  providedIn: 'root',
})
export class BusModuleService {
  private readonly httpClient = inject(HttpClientService);

  getBusModuleCode() {
    const options: HttpOptions = {
      path: PATH.BUS_MODULE.GET_ALL,
      url: URL_FAC,
    };
    return this.httpClient.get<ResponseData<BusModule[]>>(options).pipe(
      map((res: ResponseData<BusModule[]>) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      })
    );
  }

  getModuleByProcessTypeCode(processTypeCode?: string) {
    const params: any = {};

    if (processTypeCode !== undefined && processTypeCode !== null) {
      params.processTypeCode = processTypeCode;
    }
    const options: HttpOptions = {
      path: PATH.BUS_MODULE.GET_BY_PROCESS_TYPE_CODE,
      url: URL_FAC,
      params
    };
    return this.httpClient.get<ResponseData<BusModuleProcessType[]>>(options).pipe(
      map((res: ResponseData<BusModuleProcessType[]>) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      })
    );
  }

  getFilterTree() {
    const options: HttpOptions = {
      path: PATH.BUS_MODULE.GET_FILTER_TREE,
      url: URL_FAC,
    };

    return this.httpClient.get<ResponseData<AcctEntryTree[]>>(options).pipe(
      map((res) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      }),
    );
  }
}
