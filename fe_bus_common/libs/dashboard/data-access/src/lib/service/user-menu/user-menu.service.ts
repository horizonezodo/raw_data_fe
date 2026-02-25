import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, MenuTreeNode, ResponseData } from '@mfe/service-common';
import { PATH, URL_ADMIN } from 'dashboard-constants';


@Injectable({
  providedIn: 'root'
})
export class UserMenuService {

  constructor(private httpClient: HttpClientService) {
  }

  getMenuByUser() {
    const options: HttpOptions = {
      path: PATH.MAP_MENU.GET_ALL,
      url: URL_ADMIN
    };
    return this.httpClient.get<ResponseData<MenuTreeNode[]>>(options).pipe(
      map((response: ResponseData<MenuTreeNode[]>) => {
        return response;
      })
    );
  };
  getMenuByUserChecked(userId: string) {
    const options: HttpOptions = {
      path: PATH.MAP_MENU.GET_ALL_BY_USER_CHECKED + '/' + userId,
      url: URL_ADMIN,
    };
    return this.httpClient.get<ResponseData<MenuTreeNode[]>>(options).pipe(
      map((response: ResponseData<MenuTreeNode[]>) => {
        return response;
      })
    );
  };

  getMenuByGroupChecked(groupName: string) {
    const options: HttpOptions = {
      path: PATH.MAP_MENU.GET_ALL_BY_GROUP_CHECKED + '/' + groupName,
      url: URL_ADMIN,
    };
    return this.httpClient.get<ResponseData<MenuTreeNode[]>>(options).pipe(
      map((response: ResponseData<MenuTreeNode[]>) => {
        return response;
      })
    );
  };



  grantMenuByUser(menuIds: string[], userId: string) {
    const options: HttpOptions = {
      path: PATH.MAP_MENU.GRANT_MENU_USER  + '/' + userId,
      url: URL_ADMIN,
      body: menuIds
    };
    return this.httpClient.put<ResponseData<MenuTreeNode>>(options).pipe(
      map((response: ResponseData<MenuTreeNode>) => {
        return response;
      })
    );
  }

  grantMenuByGroup(menuIds: string[], groupName: string) {
    const options: HttpOptions = {
      path: PATH.MAP_MENU.GRANT_MENU_GROUP  + '/' + groupName,
      url: URL_ADMIN,
      body: menuIds
    };
    return this.httpClient.put<ResponseData<MenuTreeNode>>(options).pipe(
      map((response: ResponseData<MenuTreeNode>) => {
        return response;
      })
    );
  }



}
