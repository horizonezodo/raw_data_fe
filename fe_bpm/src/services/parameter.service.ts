import { PATH } from '@/constants/path.constant';
import { URL_BPM } from '@/constants/url.constant';
import { Parameter } from '@/interfaces/parameter.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ParameterService {
  private readonly httpClient = inject(HttpClientService);

  getParameterByCode(paramCode: string) {
    const options: HttpOptions = {
      path: PATH.PARAMETER.GET_BY_CODE + `/${paramCode}`,
      url: URL_BPM,
    };
    return this.httpClient.get<ResponseData<Parameter>>(options).pipe(
      map((res: ResponseData<Parameter>) => {
        return res.data;
      }),
    );
  }
}
