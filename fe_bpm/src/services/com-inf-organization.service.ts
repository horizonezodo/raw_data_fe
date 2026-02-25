import { inject, Injectable } from '@angular/core';

import { map } from 'rxjs';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { PATH } from '@/constants/path.constant';
import { URL_BPM } from '@/constants/url.constant';
import { ComInfOrganizationModel } from '@/interfaces/com-inf-organization.interface';

@Injectable({
  providedIn: 'root',
})
export class ComInfOrganizationService {
  private readonly httpClient = inject(HttpClientService);

  getAll() {
    const options: HttpOptions = {
      path: PATH.ORGANIZATION.GET_ALL,
      url: URL_BPM,
    };
    return this.httpClient.get<ResponseData<ComInfOrganizationModel[]>>(options).pipe(
      map((response: ResponseData<ComInfOrganizationModel[]>) => {
        return response;
      }),
    );
  }
}
