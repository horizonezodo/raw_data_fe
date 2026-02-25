import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';
import { HttpClientService } from './httpclient.service';
import { MenuItem, HttpOptions, ResponseData, MenuTreeNode } from '@mfe/service-common';
import { PATH, URL_ADMIN } from 'dashboard-constants';

// Node flattener
export class TodoItemFlatNode {
  title: string;
  level: number;
  menuId: string;
  expandable: boolean;
  isChecked: boolean;
  routerLink: string;
  parentId: string | null;
  icon: string;
}

@Injectable({
  providedIn: 'root',
})
export class SidebarMenuService {
  private menuStateSubject = new BehaviorSubject<boolean>(false);

  currentState = this.menuStateSubject.asObservable();
  dataChange = new BehaviorSubject<MenuTreeNode[]>([]);
  menu: MenuTreeNode[] = [];
  constructor(private httpClient: HttpClientService) {}

  get data(): MenuTreeNode[] {
    return this.dataChange.value;
  }

  changeMenuState(state: boolean): void {
    this.menuStateSubject.next(state);
  }

  getMenu() {
    const options: HttpOptions = {
      path: PATH.MENU.GET_ALL,
      url: URL_ADMIN,
    };
    return this.httpClient.get<ResponseData<MenuTreeNode[]>>(options).pipe(
      map((response: ResponseData<MenuTreeNode[]>) => {
        return response;
      })
    );
  }

  saveMenu(data: any[]) {
    const options: HttpOptions = {
      path: PATH.MENU.SAVE_DRAG_DROP,
      url: URL_ADMIN,
      body: data,
    };
    return this.httpClient.put<ResponseData<MenuItem[]>>(options).pipe(
      map((response: ResponseData<MenuItem[]>) => {
        return response;
      })
    );
  }

  createMenuItem(formData: MenuItem) {
    const options: HttpOptions = {
      path: PATH.MENU.CREATE,
      url: URL_ADMIN,
      body: { ...formData },
    };
    return this.httpClient.post<ResponseData<MenuItem>>(options).pipe(
      map((response: ResponseData<MenuItem>) => {
        return response;
      })
    );
  }

  updateMenuItem(formData: MenuItem) {
    const options: HttpOptions = {
      path: PATH.MENU.UPDATE + '/' + formData.menuId,
      url: URL_ADMIN,
      body: { ...formData },
    };
    return this.httpClient.put<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  deleteMenuItem(menuId: string) {
    const options: HttpOptions = {
      path: PATH.MENU.DELETE + '/' + menuId,
      url: URL_ADMIN,
    };
    return this.httpClient.delete<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }
}
