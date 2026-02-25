import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';

import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { PATH, URL_COMMON } from '../constants';

@Injectable({
  providedIn: 'root',
})
export class TenantService {
  private readonly httpClient = inject(HttpClientService);

  checkTenantExist(tenantId: string) {
    const options: HttpOptions = {
      path: PATH.TENANT.EXIST,
      params: {
        tenantId: tenantId,
      },
      url: URL_COMMON,
      headers: {
        'X-Tenant-ID': 'MASTER',
        exception: 'true',
      },
    };

    return this.httpClient.get<ResponseData<boolean>>(options).pipe(
      map((response) => {
        return response.data;
      }),
    );
  }
}
