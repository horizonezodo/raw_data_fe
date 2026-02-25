import { PATH } from '@/constants/path.constant';
import { URL_IBM } from '@/constants/url.constant';
import { CurrencyType } from '@/interfaces/currency-type.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CurrencyTypeService {
  private readonly httpClient = inject(HttpClientService);

  getAll() {
    const options: HttpOptions = {
      path: PATH.CURRENCY_TYPE.GET_ALL,
      url: URL_IBM,
    };
    return this.httpClient.get<ResponseData<CurrencyType[]>>(options).pipe(
      map((res: ResponseData<CurrencyType[]>) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Co loi xay ra');
      }),
    );
  }
}
