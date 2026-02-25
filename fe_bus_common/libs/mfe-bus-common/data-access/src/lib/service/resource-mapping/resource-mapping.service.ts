import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  ResponseData,
} from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import { map } from 'rxjs';
import { ResourceMappingDto } from 'admin/data-access';

@Injectable({
  providedIn: 'root',
})
export class ResourceMappingService {
  constructor(private httpClient: HttpClientService) {}

  getCurrentBranch() {
    const options: HttpOptions = {
      path: PATH.RESOURCE_MAPPING.GET_CURRENT_BRANCH,
      url: URL_BUS_COMMON,
    };
    return this.httpClient.get<ResponseData<ResourceMappingDto>>(options).pipe(
      map((response: ResponseData<any>) => {
        if (response.status === 200) {
          return response.data;
        }
        throw new Error(response.message || 'Có lỗi xảy ra');
      })
    );
  }
}
