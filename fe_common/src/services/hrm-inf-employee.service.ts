import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { HrmInfEmployee } from '@/interfaces/hrm-inf-employee.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class HrmInfEmployeeService {
  private readonly httpClient = inject(HttpClientService);

  getAll() {
    const options: HttpOptions = {
      path: PATH.HRM_INF_EMPLOYEE.GET_ALL,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<HrmInfEmployee[]>>(options).pipe(
      map((response: ResponseData<HrmInfEmployee[]>) => {
        return response;
      })
    );
  }
}
