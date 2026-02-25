import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData, SearchFilter } from '@epas/core';
import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class HolidayService {
  private readonly httpClient = inject(HttpClientService);

  searchAll(filter: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.HOLIDAY.GET_ALL,
      url: URL_COMMON,
      body: filter,
    };

    return this.httpClient
      .post<ResponseData<any>>(options)
      .pipe(map((res) => res));
  }
}
