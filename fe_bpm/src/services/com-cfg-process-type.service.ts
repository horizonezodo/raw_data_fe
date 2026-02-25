import { PATH } from '@/constants/path.constant';
import { URL_BPM } from '@/constants/url.constant';
import { ComCfgProcessTypeModel } from '@/interfaces/com-cfg-process.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';

import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ComCfgProcessTypeService {
  private readonly httpClient = inject(HttpClientService);

  getAll() {
    const options: HttpOptions = {
      path: PATH.PROCESS_TYPE.GET_TYPE,
      url: URL_BPM,
    };
    return this.httpClient.get<ResponseData<ComCfgProcessTypeModel[]>>(options).pipe(
      map((response: ResponseData<ComCfgProcessTypeModel[]>) => {
        return response;
      }),
    );
  }
}
