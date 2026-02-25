import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import {
  HttpClientService,
  HttpOptions,
  ResponseData,
} from '@mfe/service-common';
import { PATH, URL_ZALO } from 'mfe-zalo/constant';
import { SyncDataResponse, TenDviResponse, ZoaIDResponse } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class SyncDataService {
  constructor(private httpClient: HttpClientService) {}

  listTenDvi() {
    const options: HttpOptions = {
      path: PATH.SUBSCRIBER.LIST_TEN_DVI,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<TenDviResponse>>(options);
  }

  listZoaID(maDvi: string) {
    const options: HttpOptions = {
      path: PATH.SUBSCRIBER.LIST_ZOA_ID,
      url: URL_ZALO,
      params: {
        maDvi: maDvi,
      },
    };
    return this.httpClient.get<ResponseData<ZoaIDResponse>>(options);
  }

  syncData(oaId: string, offset: number, limit: number, status?: number) {
    const options: HttpOptions = {
      path: PATH.ZNS_TEMPLATE.SYNC_DATA,
      url: URL_ZALO,
      headers: { oaId },
      params: { offset, limit, status },
    };
    return this.httpClient.post<ResponseData<SyncDataResponse>>(options);
  }
}
