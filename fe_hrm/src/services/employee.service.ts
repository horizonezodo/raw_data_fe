import { PATH } from '@/constants/path.constant';
import { URL_HRM } from '@/constants/url.constant';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { map } from 'rxjs';
import { Employee, EmployeeSearchRequest } from '@/interfaces/employee.interface';

@Injectable({
  providedIn: 'root',
})
export class EmployeeService {
  private readonly httpClient = inject(HttpClientService);

  search(body: EmployeeSearchRequest, pageIndex: number = 0, pageSize: number = 10) {
    const options: HttpOptions = {
      path: PATH.EMPLOYEE.SEARCH,
      url: URL_HRM,
      body: body,
      params: {
        page: pageIndex.toString(),
        size: pageSize.toString(),
      },
    };

    return this.httpClient.post<ResponseData<PageResponse<Employee[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<Employee[]>>) => {
        return response;
      }),
    );
  }

  export(fileName: string, body: EmployeeSearchRequest) {
    const options: HttpOptions = {
      path: PATH.EMPLOYEE.EXPORT_EXCEL,
      url: URL_HRM,
      body: body,
      params: {
        fileName: fileName,
      },
      responseType: 'blob',
    };
    return this.httpClient.post(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }
}
