import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';
import { HttpClientService } from './httpclient.service';
import { HttpOptions, ResponseData } from '../models';
import { PATH, URL_ADMIN } from 'dashboard-constants';

export interface MenuItem {
  id: number;
  title: string;
  icon?: string;
  routerLink?: string;
  parentId?: number | null;
  action?: string;
  isChecked: boolean;
  sortNumber: number;
  children?: MenuItem[]
}

export class MenuTreeNode {
  id: number;
  title: string;
  routerLink?: string;
  icon?: string;
  sortNumber: number;
  isChecked: boolean;
  parentId?: number | null;
  children: MenuTreeNode[] ;
}


// Node flattener
export class TodoItemFlatNode {
  title: string;
  level: number;
  id:number;
  expandable: boolean;
  isChecked:boolean;
  routerLink: string;
  parentId?: number | null;
  icon : string;
}

@Injectable({
  providedIn: 'root'
})

export class SidebarMenuService {


  private menuStateSubject = new BehaviorSubject<boolean>(false);


  currentState = this.menuStateSubject.asObservable();
  dataChange = new BehaviorSubject<MenuTreeNode[]>([]);
  menu: MenuTreeNode[] = [];
  constructor(private httpClient: HttpClientService) {
  }


  get data(): MenuTreeNode[] { return this.dataChange.value; }




  changeMenuState(state: boolean): void {
    this.menuStateSubject.next(state);
  }





  getMenu() {
    const options: HttpOptions = {
      path: PATH.MENU.GET_ALL,
      url: URL_ADMIN,
    };
    return this.httpClient.get<ResponseData<MenuItem[]>>(options).pipe(
      map((response: ResponseData<MenuItem[]>) => {
        return response;
      })
    );
  };

  saveMenu(data: any[]) {
    const options: HttpOptions = {
      path: PATH.MENU.SAVE_DRAG_DROP,
      url: URL_ADMIN,
      body: data
    };
    return this.httpClient.put<ResponseData<MenuItem[]>>(options).pipe(
        map((response: ResponseData<MenuItem[]>) => {
          return response;
        })
    );
  };




  addMenuItem(newMenuItem: MenuItem, parentId: number) {
      if (parentId) {
        newMenuItem.parentId = parentId;
      }
      if (newMenuItem.parentId == undefined) {
        newMenuItem.parentId = null;
      }
    const options: HttpOptions = {
      path: PATH.MENU.CREATE,
      url: URL_ADMIN,
      body: {...newMenuItem}
    };
    return this.httpClient.post<ResponseData<MenuItem>>(options).pipe(
      map((response: ResponseData<MenuItem>) => {
        return response;
      })
    );
  }

  updateMenuItem(updatedMenuItem: MenuItem, id: number) {
    const options: HttpOptions = {
      path: PATH.MENU.UPDATE + '/' + id,
      url: URL_ADMIN,
      body: {...updatedMenuItem}
    };
    return this.httpClient.put<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  deleteMenuItem(id: number) {
    const options: HttpOptions = {
      path: PATH.MENU.DELETE + '/' + id,
      url: URL_ADMIN
    };
    return this.httpClient.delete<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }



}
