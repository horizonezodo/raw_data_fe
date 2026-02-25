import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { CommonItem } from '@/interfaces/common.interface';
import { CtgComCommonModel } from '@/interfaces/ctg-com-common.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CtgComCommonService {
  private readonly httpClient = inject(HttpClientService);

  getCommonByTypeCode(commonTypeCode: string) {
    const options: HttpOptions = {
      path: `${PATH.COMMON.GET}/${commonTypeCode}`, // path variable
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<CommonItem[]>>(options).pipe(
      map((response: ResponseData<CommonItem[]>) => response),
    );
  }


  getCommon(commonTypeCode: string) {
    const options: HttpOptions = {
      path: PATH.COMMON.GET + '/' + commonTypeCode,
      url: URL_COMMON,
      body: {},
    };
    return this.httpClient.get<ResponseData<CtgComCommonModel[]>>(options).pipe(
      map((response: ResponseData<CtgComCommonModel[]>) => {
        return response;
      }),
    );
  }

  getListQhe(commonTypeCode: string) {
    const options: HttpOptions = {
      path: PATH.COMMON.GET_LIST,
      url: URL_COMMON,
      params: { commonTypeCode },
    };
    return this.httpClient.get<ResponseData<CtgComCommonModel[]>>(options).pipe(
      map((response: ResponseData<CtgComCommonModel[]>) => {
        return response;
      }),
    );
  }
}
