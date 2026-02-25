import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { URL_CRM } from '@/constants/url.constant';
import { PATH } from '@/constants/path.constant';
import { CtgComAreaDto, CtgInfWardDto } from '@/interfaces/ctg-com-area.interface';

@Injectable({
  providedIn: 'root',
})
export class CtgComAreaService {
  private readonly httpClient = inject(HttpClientService);

  getAreas(keyword: string, orgCode: string, page: number, size: number) {
    const options: HttpOptions = {
      path: PATH.AREA.GET_ALL,
      url: URL_CRM,
      params: {
        keyword: keyword,
        orgCode: orgCode,
        page: page,
        size: size,
      },
    };
    return this.httpClient.get<ResponseData<CtgComAreaDto[]>>(options).pipe(
      map((response: ResponseData<CtgComAreaDto[]>) => {
        return response;
      }),
    );
  }

  getListWardByOrg(orgCode: string) {
    const options: HttpOptions = {
      path: PATH.AREA.GET_LIST_WARD_BY_ORGCODE,
      url: URL_CRM,
      params: {
        orgCode,
      },
    };
    return this.httpClient.get<ResponseData<CtgInfWardDto[]>>(options).pipe(
      map((response: ResponseData<CtgInfWardDto[]>) => {
        return response;
      }),
    );
  }

  getListAreaByWard() {
    const options: HttpOptions = {
      path: PATH.AREA.GET_LIST_AREA_BY_WARD,
      url: URL_CRM,
    };
    return this.httpClient.get<ResponseData<CtgComAreaDto[]>>(options).pipe(
      map((response: ResponseData<CtgComAreaDto[]>) => {
        return response;
      }),
    );
  }
}
