import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { ComCfgMenuDTO, MenuTreeNode } from '@/interfaces/menu-sidebar.model';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class MenuSidebarService {
  private readonly httpClient = inject(HttpClientService);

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
