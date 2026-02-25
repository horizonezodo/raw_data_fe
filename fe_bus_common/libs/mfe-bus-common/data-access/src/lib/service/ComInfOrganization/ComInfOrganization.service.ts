import { Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import { map } from 'rxjs';
import { ComInfOrganizationModel } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class ComInfOrganizationService {

  constructor(private httpClient: HttpClientService) {
  }

  getAll() {
    const options: HttpOptions = {
      path: PATH.ORGANIZATION.GET_ALL,
      url: URL_BUS_COMMON
    };
    return this.httpClient.get<ResponseData<ComInfOrganizationModel[]>>(options).pipe(
      map((response: ResponseData<ComInfOrganizationModel[]>) => {
        return response;
      })
    );
  };

}
