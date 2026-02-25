
import { PATH } from '@/constants/path.constant';
import { URL_FAC } from '@/constants/url.constant';
import { ComInfCurrency } from '@/interfaces/com-inf-currency.interface';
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
export class ComInfCurrencyService {
  private readonly httpClient = inject(HttpClientService);

  getAll() {
    const options: HttpOptions = {
      path: PATH.CURRENCY_TYPE.GET_ALL,
      url: URL_FAC,
    };
    return this.httpClient.get<ResponseData<ComInfCurrency[]>>(options).pipe(
      map((response: ResponseData<ComInfCurrency[]>) => {
        return response;
      }),
    );
  }
}
