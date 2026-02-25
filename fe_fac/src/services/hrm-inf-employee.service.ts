import { PATH } from '@/constants/path.constant';
import { URL_FAC } from '@/constants/url.constant';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { map } from 'rxjs';
import { HrmInfEmployee } from '@/interfaces/hrm-inf-employee.interface';

@Injectable({
  providedIn: 'root',
})
export class HrmInfEmployeeService {
  private readonly httpClient = inject(HttpClientService);

  getList(data: any) {
    const options: HttpOptions = {
      path: PATH.HRM.GET,
      url: URL_FAC,
      params: {
        data,
      },
    };
    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      }),
    );
  }


  getAll(params:any) {
    const options: HttpOptions = {
      path: PATH.HRM_INF_EMPLOYEE.GET_ALL,
      url: URL_FAC,
      params:params
    };
    return this.httpClient.get<ResponseData<PageResponse<HrmInfEmployee[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<HrmInfEmployee[]>>) => {
        return response;
      }),
    );
  }


}
