import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, MenuItem, ResponseData } from '@mfe/service-common';
import { PATH, URL_ADMIN } from 'dashboard-constants';


@Injectable({
  providedIn: 'root'
})
export class UserMenuService {

  constructor(private httpClient: HttpClientService) {
  }

  getMenuByUser() {
    const options: HttpOptions = {
      path: PATH.MENU_MAPPING.GET_ALL,
      url: URL_ADMIN
    };
    return this.httpClient.get<ResponseData<MenuItem[]>>(options).pipe(
      map((response: ResponseData<MenuItem[]>) => {
        return response;
      })
    );
  };
  getMenuByUserChecked(userId: string) {
    const options: HttpOptions = {
      path: PATH.MENU_MAPPING.GET_ALL_BY_USER_CHECKED + '/' + userId,
      url: URL_ADMIN,
    };
    return this.httpClient.get<ResponseData<MenuItem[]>>(options).pipe(
      map((response: ResponseData<MenuItem[]>) => {
        return response;
      })
    );
  };

  getMenuByGroupChecked(groupName: string) {
    const options: HttpOptions = {
      path: PATH.MENU_MAPPING.GET_ALL_BY_GROUP_CHECKED + '/' + groupName,
      url: URL_ADMIN,
    };
    return this.httpClient.get<ResponseData<MenuItem[]>>(options).pipe(
      map((response: ResponseData<MenuItem[]>) => {
        return response;
      })
    );
  };



  grantMenuByUser(menuIds: number[], userId: string) {
    const options: HttpOptions = {
      path: PATH.MENU_MAPPING.GRANT_MENU_USER  + '/' + userId,
      url: URL_ADMIN,
      body: menuIds
    };
    return this.httpClient.put<ResponseData<MenuItem>>(options).pipe(
      map((response: ResponseData<MenuItem>) => {
        return response;
      })
    );
  }

  grantMenuByGroup(menuIds: number[], groupName: string) {
    const options: HttpOptions = {
      path: PATH.MENU_MAPPING.GRANT_MENU_GROUP  + '/' + groupName,
      url: URL_ADMIN,
      body: menuIds
    };
    return this.httpClient.put<ResponseData<MenuItem>>(options).pipe(
      map((response: ResponseData<MenuItem>) => {
        return response;
      })
    );
  }



}
