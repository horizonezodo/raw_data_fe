import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  ResponseData,
} from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import { map } from 'rxjs';
import { CtgCfgProcessGroupModel } from '../../models/ctg-cfg-process-group/ctg-cfg-process-group.model';

@Injectable({
  providedIn: 'root',
})
export class CtgCfgProcessGroupService {
  constructor(private httpClient: HttpClientService) {}

  getAll() {
    const options: HttpOptions = {
      path: PATH.PROCESS_GROUP.GET_GROUP,
      url: URL_BUS_COMMON,
    };
    return this.httpClient
      .get<ResponseData<CtgCfgProcessGroupModel[]>>(options)
      .pipe(
        map((response: ResponseData<CtgCfgProcessGroupModel[]>) => {
          return response;
        })
      );
  }
}
