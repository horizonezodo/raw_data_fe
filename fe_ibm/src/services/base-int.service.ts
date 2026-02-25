import { PATH } from '@/constants/path.constant';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';
import { URL_IBM } from '@/constants/url.constant';
import {BaseInt} from '@/interfaces/base-int.interface';

@Injectable({
  providedIn: 'root',
})
export class BaseIntService {
  private readonly httpClient = inject(HttpClientService);

  getAllBaseInt() {
    const options: HttpOptions = {
      path: PATH.BASE_INT.GET_ALL,
      url: URL_IBM,
    };
    return this.httpClient.get<ResponseData<BaseInt[]>>(options).pipe(
      map((res: ResponseData<BaseInt[]>) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      }),
    );
  }
}
