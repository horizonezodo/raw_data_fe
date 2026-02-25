import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { MenuItem, MenuTreeNode } from '@/interfaces/menu-sidebar.model';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { BehaviorSubject, map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class MenuStateService {
  private readonly menuStateSubject = new BehaviorSubject<boolean>(false);

  currentState = this.menuStateSubject.asObservable();
  dataChange = new BehaviorSubject<MenuTreeNode[]>([]);
  menu: MenuTreeNode[] = [];
  private readonly httpClient = inject(HttpClientService);

  get data(): MenuTreeNode[] {
    return this.dataChange.value;
  }

  changeMenuState(state: boolean): void {
    this.menuStateSubject.next(state);
  }

  getMenu() {
    const options: HttpOptions = {
      path: PATH.MENU.GET_ALL,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<MenuTreeNode[]>>(options).pipe(
      map((response: ResponseData<MenuTreeNode[]>) => {
        return response;
      }),
    );
  }

  saveMenu(data: any[]) {
    const options: HttpOptions = {
      path: PATH.MENU.SAVE_DRAG_DROP,
      url: URL_COMMON,
      body: data,
    };
    return this.httpClient.put<ResponseData<MenuItem[]>>(options).pipe(
      map((response: ResponseData<MenuItem[]>) => {
        return response;
      }),
    );
  }

  createMenuItem(formData: MenuItem) {
    const options: HttpOptions = {
      path: PATH.MENU.CREATE,
      url: URL_COMMON,
      body: { ...formData },
    };
    return this.httpClient.post<ResponseData<MenuItem>>(options).pipe(
      map((response: ResponseData<MenuItem>) => {
        return response;
      }),
    );
  }

  updateMenuItem(formData: MenuItem) {
    const options: HttpOptions = {
      path: PATH.MENU.UPDATE + '/' + formData.menuId,
      url: URL_COMMON,
      body: { ...formData },
    };
    return this.httpClient.put<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

  deleteMenuItem(menuId: string) {
    const options: HttpOptions = {
      path: PATH.MENU.DELETE + '/' + menuId,
      url: URL_COMMON,
    };
    return this.httpClient.delete<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }
}
