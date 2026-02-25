import { PATH } from '@/constants/path.constant';
import { URL_FAC } from '@/constants/url.constant';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';
import { ProcessType } from '@/interfaces/process-type.interface';

@Injectable({
  providedIn: 'root',
})
export class ProcessTypeService {
  private readonly httpClient = inject(HttpClientService);

  getAllProcessType() {
    const options: HttpOptions = {
      path: PATH.PROCESS_TYPE.GET_ALL,
      url: URL_FAC,
    };
    return this.httpClient.get<ResponseData<ProcessType[]>>(options).pipe(
      map((res: ResponseData<ProcessType[]>) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      })
    );
  }
}
