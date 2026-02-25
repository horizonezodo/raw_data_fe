import { Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import { map } from 'rxjs';
import { CtgCrmEconomicTypeModel } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class CtgCrmEconomicTypeService {
  constructor(private httpClient: HttpClientService) {
  }

  getAll() {
    const options: HttpOptions = {
      path: PATH.CRM_ECONOMIC.GET_ALL,
      url: URL_BUS_COMMON
    };
    return this.httpClient.get<ResponseData<CtgCrmEconomicTypeModel[]>>(options).pipe(
      map((response: ResponseData<CtgCrmEconomicTypeModel[]>) => {
        return response;
      })
    );
  };
}
