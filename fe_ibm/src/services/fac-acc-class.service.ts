import { PATH } from '@/constants/path.constant';
import {URL_FAC} from '@/constants/url.constant';
import { inject, Injectable } from '@angular/core';
import {HttpClientService, HttpOptions, PageResponse, ResponseData} from '@epas/core';
import { map } from 'rxjs';
import {AccClass} from '@/interfaces/acc-class.interface';

@Injectable({
  providedIn: 'root',
})
export class FacAccClassService {
  private readonly httpClient = inject(HttpClientService);

  search(keyword: string,
         pageable: { page: number; size: number; sort?: string }) {
    const options: HttpOptions = {
      path: PATH.FAC_ACC_CLASS.SEARCH,
      url: URL_FAC,
      params: {
        keyword: keyword,
        page: pageable.page,
        size: pageable.size,
      },
    };
    return this.httpClient.get<ResponseData<PageResponse<AccClass[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<AccClass[]>>) => {
        return response;
      }),
    );
  }
}
