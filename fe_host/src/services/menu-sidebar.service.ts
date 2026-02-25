import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';

import { URL_COMMON, PATH } from '../constants';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { ComCfgMenuDTO, MenuTreeNode } from '../models/menu-sidebar.inerface';

@Injectable({
  providedIn: 'root',
})
export class MenuSidebarService {
  httpClient = inject(HttpClientService);

  getMenuByUser() {
    const options: HttpOptions = {
      path: PATH.MAP_MENU.GET_ALL,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<MenuTreeNode[]>>(options).pipe(
      map((response: ResponseData<MenuTreeNode[]>) => {
        return response;
      }),
    );
  }
  getMenuByUserChecked(userId: string) {
    const options: HttpOptions = {
      path: PATH.MAP_MENU.GET_ALL_BY_USER_CHECKED + '/' + userId,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<ComCfgMenuDTO[]>>(options).pipe(
      map((response: ResponseData<ComCfgMenuDTO[]>) => {
        return response;
      }),
    );
  }

  getMenuByGroupChecked(groupName: string) {
    const options: HttpOptions = {
      path: PATH.MAP_MENU.GET_ALL_BY_GROUP_CHECKED + '/' + groupName,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<ComCfgMenuDTO[]>>(options).pipe(
      map((response: ResponseData<ComCfgMenuDTO[]>) => {
        return response;
      }),
    );
  }

  grantMenuByUser(menuIds: string[], userId: string) {
    const options: HttpOptions = {
      path: PATH.MAP_MENU.GRANT_MENU_USER + '/' + userId,
      url: URL_COMMON,
      body: menuIds,
    };
    return this.httpClient.put<ResponseData<MenuTreeNode>>(options).pipe(
      map((response: ResponseData<MenuTreeNode>) => {
        return response;
      }),
    );
  }

  grantMenuByGroup(menuIds: string[], groupName: string) {
    const options: HttpOptions = {
      path: PATH.MAP_MENU.GRANT_MENU_GROUP + '/' + groupName,
      url: URL_COMMON,
      body: menuIds,
    };
    return this.httpClient.put<ResponseData<MenuTreeNode>>(options).pipe(
      map((response: ResponseData<MenuTreeNode>) => {
        return response;
      }),
    );
  }
}
