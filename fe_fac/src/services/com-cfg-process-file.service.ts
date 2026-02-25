import { PATH } from '@/constants/path.constant';
import { URL_FAC } from '@/constants/url.constant';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';
import { ComCfgProcessFile } from '@/interfaces/com-cfg-process-file.interface';

@Injectable({
  providedIn: 'root',
})
export class ComCfgProcessFileService {
  private readonly httpClient = inject(HttpClientService);

  getAll(processTypeCode: string) {
    const options: HttpOptions = {
      path: PATH.COM_CFG_PROCESS_FILE.GET_ALL,
      url: URL_FAC,
      params:{processTypeCode}

    };
    return this.httpClient.get<ResponseData<ComCfgProcessFile[]>>(options).pipe(
      map((response: ResponseData<ComCfgProcessFile[]>) => {
        return response;
      }),
    );
  }

}
