import { PATH } from '@/constants/path.constant';
import { URL_HRM } from '@/constants/url.constant';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { map } from 'rxjs';
import { WorkingStatusOptions } from '@/interfaces/working-status.interface';

@Injectable({
  providedIn: 'root',
})
export class WorkingStatusService {
  private readonly httpClient = inject(HttpClientService);

  getOptions() {
    const options: HttpOptions = {
      path: PATH.WORKING_STATUS.GET_OPTIONS,
      url: URL_HRM,
    };
    return this.httpClient.get<ResponseData<WorkingStatusOptions[]>>(options).pipe(
      map((response: ResponseData<WorkingStatusOptions[]>) => {
        return response;
      }),
    );
  }
}
