import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { URL_LOAN } from '@/constants/url.constants';
import { PATH } from '@/constants/path.constants';
import { Common } from '@/interfaces/common.interface';

@Injectable({
  providedIn: 'root'
})
export class CommonService {
  constructor(private readonly httpClient: HttpClientService) { }

  getAllByTypeCode(code: string) {
    const options: HttpOptions = {
      path: PATH.COMMON.GET_COMMON,
      url: URL_LOAN,
      params: {
        commonTypeCode: code
      }
    };
    return this.httpClient.get<ResponseData<Common[]>>(options).pipe(
      map((res: ResponseData<Common[]>) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      })
    );
  }

}
