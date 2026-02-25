import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  ResponseData,
} from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import { map } from 'rxjs';
import { CommonItem, CtgComCommonModel } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class CtgComCommonService {
  constructor(private httpClient: HttpClientService) {}

  getCommonByTypeCode(commonTypeCode: string) {
    const options: HttpOptions = {
      path: PATH.COMMON.GET_COMMON_BY_TYPE_CODE,
      params: { commonTypeCode },
      url: URL_BUS_COMMON,
    };
    return this.httpClient.get<ResponseData<CommonItem[]>>(options).pipe(
      map((response: ResponseData<CommonItem[]>) => {
        return response;
      })
    );
  }

  getCommon(commonTypeCode: string) {
    const options: HttpOptions = {
      path: PATH.COMMON.GET_COMMON,
      url: URL_BUS_COMMON,
      params: { commonTypeCode },
    };
    return this.httpClient.get<ResponseData<CtgComCommonModel[]>>(options).pipe(
      map((response: ResponseData<CtgComCommonModel[]>) => {
        return response;
      })
    );
  }

  getListQhe(commonTypeCode: string) {
    const options: HttpOptions = {
      path: PATH.COMMON.GET_LIST,
      url: URL_BUS_COMMON,
      params: { commonTypeCode },
    };
    return this.httpClient.get<ResponseData<CtgComCommonModel[]>>(options).pipe(
      map((response: ResponseData<CtgComCommonModel[]>) => {
        return response;
      })
    );
  }
}
