import { PATH } from '@/constants/path.constant';
import { URL_HRM } from '@/constants/url.constant';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { map } from 'rxjs';
import { Employee, EmployeeSearchRequest } from '@/interfaces/employee.interface';

@Injectable({
  providedIn: 'root',
})
export class EmployeeTabsService {
  private readonly httpClient = inject(HttpClientService);

  downloadFile = (fileId: string) => {
    const options: HttpOptions = {
      path: PATH.EMPLOYEE_TABS.DOWNLOAD,
      params: { fileId },
      url: URL_HRM,
      responseType: 'blob',
    };
    return this.httpClient.post<Blob>(options);
  };
}
