import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, PageResponse, ResponseData, SearchFilter } from '@mfe/service-common';
import { PATH, URL_ADMIN } from 'dashboard-constants';
// eslint-disable-next-line @nx/enforce-module-boundaries
import { ExportExcelRequest, Group, Role, TemplateFileSearch, Users } from 'admin/data-access';


@Injectable({
  providedIn: 'root'
})
export class UserService {

  constructor(private httpClient: HttpClientService) {
  }

  getAll() {
    const options: HttpOptions = {
      path: PATH.USERS.GET_ALL,
      url: URL_ADMIN
    };
    return this.httpClient.get<ResponseData<Users[]>>(options).pipe(
      map((response: ResponseData<Users[]>) => {
        return response;
      })
    );
  };

  search(data:SearchFilter) {
    const options: HttpOptions = {
      path: PATH.USERS.SEARCH,
      url: URL_ADMIN,
      body: { ...data }
    };
    return this.httpClient.post<ResponseData<PageResponse<Users[]>>>(options).pipe(
      map((res) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      })
    );
  };

   downloadExcel(data: ExportExcelRequest, fileName: string) {
    console.log("data truyền trong service", data);
      const options: HttpOptions = {
        path: PATH.USERS.EXPORT_EXCEL + '/' + fileName,
        url: URL_ADMIN,
        responseType: "blob",
        observe: 'response',
        body: { ...data }
      };
      return this.httpClient.post<any>(options).pipe(
        map((response: any) => {
          return response;
        })
      );
    }

  findOne(userId: string) {
    const options: HttpOptions = {
      path: PATH.USERS.GET_ONE + '/' + userId,
      url: URL_ADMIN
    };
    return this.httpClient.get<ResponseData<Users>>(options).pipe(
      map((response: ResponseData<Users>) => {
        return response;
      })
    );
  }


  create(data: Users) {
    const options: HttpOptions = {
      path: PATH.USERS.CREATE,
      url: URL_ADMIN,
      body: { ...data }
    };
    return this.httpClient.post<ResponseData<Users>>(options).pipe(
      map((response: ResponseData<Users>) => {
        return response;
      })
    );
  }

  update(userId: string, data: Users) {
    const options: HttpOptions = {
      path: PATH.USERS.UPDATE + '/' + userId,
      url: URL_ADMIN,
      body: { ...data }
    };
    return this.httpClient.put<ResponseData<Users>>(options).pipe(
      map((response: ResponseData<Users>) => {
        return response;
      })
    );
  }


  delete(id: string) {
    const options: HttpOptions = {
      path: PATH.USERS.DELETE + '/' + id,
      url: URL_ADMIN
    };
    return this.httpClient.delete<ResponseData<Users>>(options).pipe(
      map((response: ResponseData<Users>) => {
        return response;
      })
    );
  }


  listRolesByUser(id: string) {
    const options: HttpOptions = {
      path: PATH.USERS.LIST_ROLE_BY_USER + '/' + id,
      url: URL_ADMIN
    };
    return this.httpClient.get<ResponseData<Role[]>>(options).pipe(
      map((response: ResponseData<Role[]>) => {
        return response;
      })
    );
  };

  listGroupsByUser(id: string) {
    const options: HttpOptions = {
      path: PATH.USERS.LIST_GROUP_BY_USER + '/' + id,
      url: URL_ADMIN
    };
    return this.httpClient.get<ResponseData<Group[]>>(options).pipe(
      map((response: ResponseData<Group[]>) => {
        return response;
      })
    );
  };

  assignRealmRoles(userId: string, roleNames: string[]) {
    const options: HttpOptions = {
      path: PATH.USERS.ASSIGN_REALM_ROLES + '/' + userId,
      url: URL_ADMIN,
      body: roleNames
    };
    return this.httpClient.put<ResponseData<Role[]>>(options).pipe(
      map((response: ResponseData<Role[]>) => {
        return response;
      })
    );
  };

  unAssignRoles(userId: string, roleNames: string[]) {
    const options: HttpOptions = {
      path: PATH.USERS.UN_ASSIGN_ROLES + '/' + userId,
      url: URL_ADMIN,
      body: roleNames
    };
    return this.httpClient.delete<ResponseData<Role[]>>(options).pipe(
      map((response: ResponseData<Role[]>) => {
        return response;
      })
    );
  };

  joinGroup(userId: string, groupIds: string[]) {
    const options: HttpOptions = {
      path: PATH.USERS.JOIN_GROUP + '/' + userId,
      url: URL_ADMIN,
      body: groupIds
    };
    return this.httpClient.put<ResponseData<Group[]>>(options).pipe(
      map((response: ResponseData<Group[]>) => {
        return response;
      })
    );
  };


  leaveGroup(userId: string, groupIds: string[]) {
    const options: HttpOptions = {
      path: PATH.USERS.LEAVE_GROUP + '/' + userId,
      url: URL_ADMIN,
      body: groupIds
    };
    return this.httpClient.delete<ResponseData<Group[]>>(options).pipe(
      map((response: ResponseData<Group[]>) => {
        return response;
      })
    );
  };


}
