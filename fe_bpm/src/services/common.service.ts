import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { URL_BPM } from '@/constants/url.constant';
import { PATH } from '@/constants/path.constant';
import { Common } from '@/interfaces/common.interface';

@Injectable({
  providedIn: 'root',
})
export class CommonService {
  constructor(private readonly httpClient: HttpClientService) {}

  getAllByTypeCode(code: string) {
    const options: HttpOptions = {
      path: PATH.COMMON.GET_COMMON_BY_TYPE_CODE,
      url: URL_BPM,
      params: {
        commonTypeCode: code,
      },
    };
    return this.httpClient.get<ResponseData<Common[]>>(options).pipe(
      map((res: ResponseData<Common[]>) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      }),
    );
  }

}
