import { Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@mfe/service-common';
import { PATH , URL_CATEGORY } from 'category-constants';
import { ComInfOrganizationModel, Organization } from '../../models';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class OrganizationService {
  constructor(private httpClient: HttpClientService) {}

  getAll() {
    const options: HttpOptions = {
      path: PATH.ORGANIZATION.GET_ALL,
      url: URL_CATEGORY,
    };
    return this.httpClient.get<ComInfOrganizationModel[]>(options).pipe(
      map((response: ComInfOrganizationModel[]) => {
        return response;
      })
    );
  }
  getAllOrganization() {
    const options: HttpOptions = {
      path: PATH.ORGANIZATION.GET_ALL,
      url: URL_CATEGORY,
    };
    return this.httpClient.get<ResponseData<Organization[]>>(options).pipe(
      map((response: ResponseData<Organization[]>) => {
        return response;
      })
    );
  }
}
