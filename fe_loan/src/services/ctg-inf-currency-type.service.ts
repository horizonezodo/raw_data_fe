import { PATH } from '@/constants/path.constants';
import { URL_LOAN } from '@/constants/url.constants';
import { CtgInfCurrencyTypeModel } from '@/interfaces/ctg-inf-currency-type.model';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CtgInfCurrencyTypeService {
  private readonly httpClient = inject(HttpClientService);

  getAll() {
    const options: HttpOptions = {
      path: PATH.CTG_INF_CURRENCY_TYPE.GET_ALL,
      url: URL_LOAN,
    };
    return this.httpClient.get<CtgInfCurrencyTypeModel[]>(options).pipe(
      map((response: CtgInfCurrencyTypeModel[]) => {
        return response;
      }),
    );
  }
}
