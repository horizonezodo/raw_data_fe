import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  ResponseData,
} from '@mfe/service-common';
import { PATH, URL_CATEGORY } from 'category-constants';

import { map } from 'rxjs';
import { CtgInfCurrencyTypeModel } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class CtgInfCurrencyTypeService {
  constructor(private httpClient: HttpClientService) {}

  getAll() {
    const options: HttpOptions = {
      path: PATH.CTG_INF_CURRENCY_TYPE.GET_ALL,
      url: URL_CATEGORY,
    };
    return this.httpClient.get<CtgInfCurrencyTypeModel[]>(options).pipe(
      map((response: CtgInfCurrencyTypeModel[]) => {
        return response;
      })
    );
  }
}
