import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { Group } from '@/interfaces/group.interface';
import { RemoteUrl } from '@/interfaces/remote-url.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class RemoteDynamicService {
  private readonly httpClient = inject(HttpClientService);

  getAllUrl() {
    const options: HttpOptions = {
      path: PATH.REMOTE_URL.GET_ALL_MODULE,
      url: URL_COMMON,
    };
    return this.httpClient.get<RemoteUrl[]>(options).pipe(
      map((response: RemoteUrl[]) => {
        return response;
      })
    );
  }

  create(remoteUrl: RemoteUrl) {
    const options: HttpOptions = {
      path: PATH.REMOTE_URL.CREATE,
      url: URL_COMMON,
      body: remoteUrl,
    };
    return this.httpClient.post<ResponseData<RemoteUrl>>(options).pipe(
      map((response: ResponseData<RemoteUrl>) => {
        return response;
      })
    );
  }

  update(remoteName: string, remoteUrl: RemoteUrl) {
    const options: HttpOptions = {
      path: PATH.REMOTE_URL.UPDATE + '/' + remoteName,
      url: URL_COMMON,
      body: remoteUrl,
    };
    return this.httpClient.put<ResponseData<RemoteUrl>>(options).pipe(
      map((response: ResponseData<RemoteUrl>) => {
        return response;
      })
    );
  }

  delete(remoteName: string) {
    const options: HttpOptions = {
      path: PATH.REMOTE_URL.DELETE + '/' + remoteName,
      url: URL_COMMON,
    };
    return this.httpClient.delete<ResponseData<Group>>(options).pipe(
      map((response: ResponseData<Group>) => {
        return response;
      })
    );
  }
}
