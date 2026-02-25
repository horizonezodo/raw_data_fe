import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, ResponseData } from '@mfe/service-common';
import { PATH, URL_ADMIN } from 'dashboard-constants';
import { Group, MapRemoteUrl, RemoteUrl } from 'admin/data-access';


@Injectable({
  providedIn: 'root'
})
export class RemoteDynamicService {

  constructor(private httpClient: HttpClientService) {
  }

  findAll() {
    const options: HttpOptions = {
      path: PATH.REMOTE_URL.GET_ALL,
      url: URL_ADMIN
    };
    return this.httpClient.get<ResponseData<MapRemoteUrl>>(options).pipe(
      map((response: ResponseData<MapRemoteUrl>) => {
        return response;
      })
    );
  };

  getAllUrl() {
    const options: HttpOptions = {
      path: PATH.REMOTE_URL.GET_ALL_MODULE,
      url: URL_ADMIN
    };
    return this.httpClient.get<RemoteUrl[]>(options).pipe(
        map((response: RemoteUrl[]) => {
          return response;
        })
    );
  };



  create(remoteUrl: RemoteUrl) {
    const options: HttpOptions = {
      path: PATH.REMOTE_URL.CREATE,
      url: URL_ADMIN,
      body: remoteUrl
    };
    return this.httpClient.post<ResponseData<RemoteUrl>>(options).pipe(
      map((response: ResponseData<RemoteUrl>) => {
        return response;
      })
    );
  }

  update(remoteName: string, remoteUrl: RemoteUrl) {
    const options: HttpOptions = {
      path: PATH.REMOTE_URL.UPDATE + "/" + remoteName,
      url: URL_ADMIN,
      body: remoteUrl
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
      url: URL_ADMIN
    };
    return this.httpClient.delete<ResponseData<Group>>(options).pipe(
      map((response: ResponseData<Group>) => {
        return response;
      })
    );
  }


}
