import { Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import { map } from 'rxjs';
import { CtgCrmIndustryModel } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class CtgCrmIndustryService {
  constructor(private httpClient: HttpClientService) {
  }

  getAll() {
    const options: HttpOptions = {
      path: PATH.CRM_INDUSTRY.GET_ALL,
      url: URL_BUS_COMMON
    };
    return this.httpClient.get<ResponseData<CtgCrmIndustryModel[]>>(options).pipe(
      map((response: ResponseData<CtgCrmIndustryModel[]>) => {
        return response;
      })
    );
  };
}
