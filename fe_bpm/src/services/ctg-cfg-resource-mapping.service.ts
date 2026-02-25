import { PATH } from '@/constants/path.constant';
import { URL_BPM } from '@/constants/url.constant';
import { ResourceMappingDto } from '@/interfaces/smr-txn-score-status.interface';
import { inject, Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  ResponseData,
} from '@epas/core';
import { map } from 'rxjs';
@Injectable({
  providedIn: 'root',
})
export class ResourceMappingService {
  private readonly httpClient = inject(HttpClientService);

  GetAll(resourceTypeCode: string) {
    const options: HttpOptions = {
      path: PATH.RESOURCE_MAPPING.GET_ALL,
      url: URL_BPM,
      params: {
        resourceTypeCode: resourceTypeCode
      }
    };
    return this.httpClient.get<ResponseData<ResourceMappingDto[]>>(options).pipe(
      map((response: ResponseData<ResourceMappingDto[]>) => {
        return response;
      })
    );
  };

  getCurrentBranch() {
    const options: HttpOptions = {
      path: PATH.RESOURCE_MAPPING.GET_CURRENT_BRANCH,
      url: URL_BPM,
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

  validateTransactionReport(statusCode?: string, regulatoryTypeCode?: string) {
    const options: HttpOptions = {
      path: PATH.RESOURCE_MAPPING.VALIDATE_TRANSACTION_REPORT,
      url: URL_BPM,
      params: {
        statusCode: statusCode,
        regulatoryTypeCode: regulatoryTypeCode
      }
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
