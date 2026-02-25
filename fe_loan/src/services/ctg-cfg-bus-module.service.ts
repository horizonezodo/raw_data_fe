import { PATH } from '@/constants/path.constants';
import { URL_LOAN } from '@/constants/url.constants';
import { CtgCfgBusModuleModel } from '@/interfaces/ctg-cfg-bus-module.model';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CtgCfgBusModuleService {
  private readonly httpClient = inject(HttpClientService);

  getAll() {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_BUS_MODULE.GET_ALL,
      url: URL_LOAN,
    };
    return this.httpClient.get<ResponseData<CtgCfgBusModuleModel[]>>(options).pipe(
      map((response: ResponseData<CtgCfgBusModuleModel[]>) => {
        return response;
      }),
    );
  }
}
