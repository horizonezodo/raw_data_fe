import { Injectable } from '@angular/core';
import { HttpOptions, ResponseData } from '../models';

import { firstValueFrom, map } from 'rxjs';
import { HttpClientService } from './httpclient.service';
import { PATH, URL_ADMIN } from 'dashboard-constants';

export interface RemoteModule {
  id?: number;
  remoteName: string;
  remotePath: string
}


@Injectable({
  providedIn: 'root'
})
export class RemotesModuleService {

  constructor(private httpClient: HttpClientService) {
  }

  getRemoteModules() {
    const options: HttpOptions = {
      path: PATH.REMOTE_URL.GET_ALL_MODULE,
      url: URL_ADMIN
    };
    return this.httpClient.get<RemoteModule[]>(options).pipe(
      map((response: RemoteModule[]) => {
        return response;
      })
    )
  }



  async loadRemoteModules(): Promise<any> {
    try {
      return await firstValueFrom(this.getRemoteModules());
    } catch (error) {
      return [];
    }
  }

}
