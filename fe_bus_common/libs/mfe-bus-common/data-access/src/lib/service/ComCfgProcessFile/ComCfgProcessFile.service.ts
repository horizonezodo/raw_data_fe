import { Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import { map } from 'rxjs';
import { ComCfgProcessFileModel } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class ComCfgProcessFileService {
  constructor(private httpClient: HttpClientService) {
  }

  getAll() {
    const options: HttpOptions = {
      path: PATH.CFG_PROCESS_FILE.GET_ALL,
      url: URL_BUS_COMMON
    };
    return this.httpClient.get<ResponseData<ComCfgProcessFileModel[]>>(options).pipe(
      map((response: ResponseData<ComCfgProcessFileModel[]>) => {
        return response;
      })
    );
  };
}
