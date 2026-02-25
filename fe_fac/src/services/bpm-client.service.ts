import { inject, Injectable } from '@angular/core';
import { ComCfgProcessFileDto, HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { PATH } from '@/constants/path.constant';
import { map } from 'rxjs';
import { URL_FAC } from '@/constants/url.constant';

@Injectable({
  providedIn: 'root',
})
export class BpmClientService {
  private readonly httpClient = inject(HttpClientService);

  getProcessFiles(processTypeCode: string) {
    const options: HttpOptions = {
      path: `${PATH.BPM_CLIENT.PROCESS_FILES}/${processTypeCode}`,
      url: URL_FAC,
    };
    return this.httpClient.get<ResponseData<ComCfgProcessFileDto[]>>(options).pipe(
      map((response: ResponseData<ComCfgProcessFileDto[]>) => {
        return response;
      }),
    );
  }
}
