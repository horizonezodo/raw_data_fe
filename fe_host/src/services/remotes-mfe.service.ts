import { inject, Injectable } from '@angular/core';
import { firstValueFrom, map } from 'rxjs';

import { getTenantId, HttpClientService, HttpOptions } from '@epas/core';
import { RemoteMfe } from '../models';
import { PATH, URL_COMMON } from '../constants';

@Injectable({
  providedIn: 'root',
})
export class RemotesMfeService {
  private readonly httpClient = inject(HttpClientService);

  getRemoteMfes() {
    const tenantId = getTenantId() || 'MASTER';

    const options: HttpOptions = {
      path: PATH.REMOTE_URL.GET_ALL_MFE,
      url: URL_COMMON,
      headers: {
        'X-Tenant-ID': tenantId,
      },
    };
    return this.httpClient.get<RemoteMfe[]>(options).pipe(
      map((response: RemoteMfe[]) => {
        return response;
      }),
    );
  }

  async loadRemoteModules(): Promise<any> {
    try {
      return await firstValueFrom(this.getRemoteMfes());
    } catch (error) {
      console.error('Error loading remote modules:', error);
      return [];
    }
  }
}
