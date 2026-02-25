import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { PATH } from '@/constants/path.constant';
import { URL_BPM } from '@/constants/url.constant';
import { map } from 'rxjs';
import { ComCfgBusModule } from '@/interfaces/com-cfg-bus.module';

@Injectable({
  providedIn: 'root',
})
export class ComCfgBusModuleService {
  private readonly httpClient = inject(HttpClientService);

  getAll() {
    const options: HttpOptions = {
      path: PATH.BUS_MODULE.GET_ALL,
      url: URL_BPM,
    };

    return this.httpClient
      .get<ResponseData<ComCfgBusModule[]>>(options)
      .pipe(
        map((res) => res?.data ?? [])
      );
  }
}
