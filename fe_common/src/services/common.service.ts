import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { Common, CommonItem } from '@/interfaces/common.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CommonService {
  private readonly httpClient = inject(HttpClientService);

  getCommon(commonTypeCode: string) {
    const options: HttpOptions = {
      path: PATH.COMMON.GET + `/${commonTypeCode}`,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<CommonItem[]>>(options).pipe(
      map((response: ResponseData<CommonItem[]>) => {
        return response;
      })
    );
  }

  getAllByTypeCode(code: string) {
    const options: HttpOptions = {
      path: PATH.COMMON.GET + `/${code}`,
      url: URL_COMMON,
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
