import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { Group } from '@/interfaces/group.interface';
import { Role } from '@/interfaces/role.interface';
import { User } from '@/interfaces/user.interface';
import { inject, Injectable } from '@angular/core';
import {
  ExportExcelRequest,
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
  SearchFilter,
} from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly httpClient = inject(HttpClientService);

  getAll() {
    const options: HttpOptions = {
      path: PATH.USERS.GET_ALL,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<User[]>>(options).pipe(
      map((response: ResponseData<User[]>) => {
        return response;
      }),
    );
  }

  search(data: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.USERS.SEARCH,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<PageResponse<User[]>>>(options).pipe(
      map((res) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      }),
    );
  }

  downloadExcel(data: ExportExcelRequest, fileName: string) {
    const options: HttpOptions = {
      path: PATH.USERS.EXPORT_EXCEL + '/' + fileName,
      url: URL_COMMON,
      responseType: 'blob',
      observe: 'response',
      body: { ...data },
    };
    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

  findOne(userId: string) {
    const options: HttpOptions = {
      path: PATH.USERS.GET_ONE + '/' + userId,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<User>>(options).pipe(
      map((response: ResponseData<User>) => {
        return response;
      }),
    );
  }

  create(data: User) {
    const options: HttpOptions = {
      path: PATH.USERS.CREATE,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<User>>(options).pipe(
      map((response: ResponseData<User>) => {
        return response;
      }),
    );
  }

  update(userId: string, data: User) {
    const options: HttpOptions = {
      path: PATH.USERS.UPDATE + '/' + userId,
      url: URL_COMMON,
      body: { ...data },
    };
    return this.httpClient.put<ResponseData<User>>(options).pipe(
      map((response: ResponseData<User>) => {
        return response;
      }),
    );
  }

  delete(id: string) {
    const options: HttpOptions = {
      path: PATH.USERS.DELETE + '/' + id,
      url: URL_COMMON,
    };
    return this.httpClient.delete<ResponseData<User>>(options).pipe(
      map((response: ResponseData<User>) => {
        return response;
      }),
    );
  }

  listRolesByUser(id: string) {
    const options: HttpOptions = {
      path: PATH.USERS.LIST_ROLE_BY_USER + '/' + id,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<Role[]>>(options).pipe(
      map((response: ResponseData<Role[]>) => {
        return response;
      }),
    );
  }

  listGroupsByUser(id: string) {
    const options: HttpOptions = {
      path: PATH.USERS.LIST_GROUP_BY_USER + '/' + id,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<Group[]>>(options).pipe(
      map((response: ResponseData<Group[]>) => {
        return response;
      }),
    );
  }

  assignRealmRoles(userId: string, roleNames: string[]) {
    const options: HttpOptions = {
      path: PATH.USERS.ASSIGN_REALM_ROLES + '/' + userId,
      url: URL_COMMON,
      body: roleNames,
    };
    return this.httpClient.put<ResponseData<Role[]>>(options).pipe(
      map((response: ResponseData<Role[]>) => {
        return response;
      }),
    );
  }

  unAssignRoles(userId: string, roleNames: string[]) {
    const options: HttpOptions = {
      path: PATH.USERS.UN_ASSIGN_ROLES + '/' + userId,
      url: URL_COMMON,
      body: roleNames,
    };
    return this.httpClient.delete<ResponseData<Role[]>>(options).pipe(
      map((response: ResponseData<Role[]>) => {
        return response;
      }),
    );
  }

  joinGroup(userId: string, groupIds: string[]) {
    const options: HttpOptions = {
      path: PATH.USERS.JOIN_GROUP + '/' + userId,
      url: URL_COMMON,
      body: groupIds,
    };
    return this.httpClient.put<ResponseData<Group[]>>(options).pipe(
      map((response: ResponseData<Group[]>) => {
        return response;
      }),
    );
  }

  leaveGroup(userId: string, groupIds: string[]) {
    const options: HttpOptions = {
      path: PATH.USERS.LEAVE_GROUP + '/' + userId,
      url: URL_COMMON,
      body: groupIds,
    };
    return this.httpClient.delete<ResponseData<Group[]>>(options).pipe(
      map((response: ResponseData<Group[]>) => {
        return response;
      }),
    );
  }

  changePassword(userId: string, newPass: string) {
    const options: HttpOptions = {
      path: PATH.USERS.CHANGE_PASSWORD,
      url: URL_COMMON,
      params: { userId, newPass },
    };
    return this.httpClient.post<ResponseData<User[]>>(options).pipe(
      map((response: ResponseData<User[]>) => {
        return response;
      }),
    );
  }
}
