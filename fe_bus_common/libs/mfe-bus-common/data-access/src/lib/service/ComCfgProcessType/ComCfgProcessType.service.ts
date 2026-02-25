import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  ResponseData,
} from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import { map } from 'rxjs';
import { ComCfgProcessTypeModel } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class ComCfgProcessTypeService {
  constructor(private httpClient: HttpClientService) {}

  getAll() {
    const options: HttpOptions = {
      path: PATH.PROCESS_TYPE.GET_TYPE,
      url: URL_BUS_COMMON,
    };
    return this.httpClient
      .get<ResponseData<ComCfgProcessTypeModel[]>>(options)
      .pipe(
        map((response: ResponseData<ComCfgProcessTypeModel[]>) => {
          return response;
        })
      );
  }

  getProcessTypeByGroup(processGroupCode: string) {
    const options: HttpOptions = {
      path: PATH.PROCESS_TYPE.GET_PROCESS_TYPE_BY_GROUP,
      url: URL_BUS_COMMON,
      params: { processGroupCode },
    };
    return this.httpClient
      .get<ResponseData<ComCfgProcessTypeModel[]>>(options)
      .pipe(
        map((response: ResponseData<ComCfgProcessTypeModel[]>) => {
          return response;
        })
      );
  }
}
