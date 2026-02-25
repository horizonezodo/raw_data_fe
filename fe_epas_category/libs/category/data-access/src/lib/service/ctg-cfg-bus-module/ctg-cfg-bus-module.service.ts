import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
} from '@mfe/service-common';
import { PATH, URL_CATEGORY } from 'category-constants';
import { CtgCfgBusModuleModel, CtgCfgInterestRateModel } from '../../models';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CtgCfgBusModuleService {
  constructor(private httpClient: HttpClientService) {}

  getAll() {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_BUS_MODULE.GET_ALL,
      url: URL_CATEGORY,
    };
    return this.httpClient
      .get<ResponseData<CtgCfgBusModuleModel[]>>(options)
      .pipe(
        map((response: ResponseData<CtgCfgBusModuleModel[]>) => {
          return response;
        })
      );
  }
}
