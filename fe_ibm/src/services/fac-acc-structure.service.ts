import { PATH } from '@/constants/path.constant';
import {URL_FAC} from '@/constants/url.constant';
import { inject, Injectable } from '@angular/core';
import {HttpClientService, HttpOptions, ResponseData} from '@epas/core';
import { map } from 'rxjs';
import {AccStructure} from '@/interfaces/acc-structure.interface';

@Injectable({
  providedIn: 'root',
})
export class FacAccStructureService {
  private readonly httpClient = inject(HttpClientService);

  getAll() {
    const options: HttpOptions = {
      path: PATH.FAC_ACC_STRUCTURE.GET_ALL,
      url: URL_FAC,
    };
    return this.httpClient.get<ResponseData<AccStructure[]>>(options).pipe(
      map((res: ResponseData<AccStructure[]>) => {
        if (res.status === 200) {
          return res;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      }),
    );
  }
}
