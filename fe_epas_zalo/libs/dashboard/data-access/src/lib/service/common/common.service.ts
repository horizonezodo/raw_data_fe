import { map } from 'rxjs';
import { Injectable } from '@angular/core';
import {
  HttpOptions,
  ResponseData,
  HttpClientService,
} from '@mfe/service-common';
import { PATH, URL_ADMIN } from 'dashboard-constants';
import { CommonItem } from '../../models/common/common.model';

@Injectable({
  providedIn: 'root',
})
export class CommonService {
  constructor(private httpClient: HttpClientService) {}

  getCommon(commonTypeCode: string) {
    const options: HttpOptions = {
      path: PATH.COMMON.GET + `/${commonTypeCode}`,
      url: URL_ADMIN,
    };
    return this.httpClient.get<ResponseData<CommonItem[]>>(options).pipe(
      map((response: ResponseData<CommonItem[]>) => {
        return response;
      })
    );
  }
}
