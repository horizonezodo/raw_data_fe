import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  ResponseData,
} from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import { map } from 'rxjs';
import { Parameter } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class ParameterService {
  constructor(private httpClient: HttpClientService) {}

  getParameterByCode(paramCode: string) {
    const options: HttpOptions = {
      path: PATH.PARAMETER.GET_BY_CODE + `/${paramCode}`,
      url: URL_BUS_COMMON,
    };
    return this.httpClient.get<ResponseData<Parameter>>(options).pipe(
      map((res: ResponseData<Parameter>) => {
        return res.data;
      })
    );
  }
}
