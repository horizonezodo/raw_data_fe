import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { Group } from '@/interfaces/group.interface';
import { Role } from '@/interfaces/role.interface';
import { User } from '@/interfaces/user.interface';
import { inject, Injectable } from '@angular/core';
import { ExportExcelRequest, HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class GroupsService {
  private readonly httpClient = inject(HttpClientService);

  findAll() {
    const options: HttpOptions = {
      path: PATH.GROUP.GET_ALL,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<Group[]>>(options).pipe(
      map((response: ResponseData<Group[]>) => {
        return response;
      })
    );
  }

  findOne(id: string) {
    const options: HttpOptions = {
      path: PATH.GROUP.GET_ONE + '/' + id,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<Group>>(options).pipe(
      map((response: ResponseData<Group>) => {
        return response;
      })
    );
  }

  create(groupName: string) {
    const options: HttpOptions = {
      path: PATH.GROUP.CREATE,
      url: URL_COMMON,
      params: { groupName },
    };
    return this.httpClient.post<ResponseData<Group>>(options).pipe(
      map((response: ResponseData<Group>) => {
        return response;
      })
    );
  }

  createChildGroup(groupName: string, parentGroupId: string) {
    const options: HttpOptions = {
      path: PATH.GROUP.CREATE_CHILD,
      url: URL_COMMON,
      params: { groupName, parentGroupId },
    };
    return this.httpClient.post<ResponseData<Group>>(options).pipe(
      map((response: ResponseData<Group>) => {
        return response;
      })
    );
  }

  update(id: string, groupName: string) {
    const options: HttpOptions = {
      path: PATH.GROUP.UPDATE + '/' + id,
      url: URL_COMMON,
      params: { groupName },
    };
    return this.httpClient.put<ResponseData<Group>>(options).pipe(
      map((response: ResponseData<Group>) => {
        return response;
      })
    );
  }

  moveGroup(id: string, newParentGroupId: string) {
    const options: HttpOptions = {
      path: PATH.GROUP.MOVE_GROUP + '/' + id,
      url: URL_COMMON,
      params: { newParentGroupId },
    };
    return this.httpClient.put<ResponseData<Group>>(options).pipe(
      map((response: ResponseData<Group>) => {
        return response;
      })
    );
  }

  delete(id: string) {
    const options: HttpOptions = {
      path: PATH.GROUP.DELETE + '/' + id,
      url: URL_COMMON,
    };
    return this.httpClient.delete<ResponseData<Group>>(options).pipe(
      map((response: ResponseData<Group>) => {
        return response;
      })
    );
  }

  listUserByGroup(groupId: string) {
    const options: HttpOptions = {
      path: PATH.GROUP.LIST_USER_BY_GROUP + '/' + groupId,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<User[]>>(options).pipe(
      map((response: ResponseData<User[]>) => {
        return response;
      })
    );
  }

  addMembersToGroup(groupId: string, userIds: string[]) {
    const options: HttpOptions = {
      path: PATH.GROUP.ADD_MEMBERS_TO_GROUP + '/' + groupId,
      url: URL_COMMON,
      body: userIds,
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  leaveMembersToGroup(groupId: string, userIds: string[]) {
    const options: HttpOptions = {
      path: PATH.GROUP.LEAVE_MEMBERS_TO_GROUP + '/' + groupId,
      url: URL_COMMON,
      body: userIds,
    };
    return this.httpClient.delete<ResponseData<any>>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  addRolesToGroup(groupId: string, roleNames: string[]) {
    const options: HttpOptions = {
      path: PATH.GROUP.ADD_ROLES_TO_GROUP + '/' + groupId,
      url: URL_COMMON,
      body: roleNames,
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  removeRolesToGroup(groupId: string, roleNames: string[]) {
    const options: HttpOptions = {
      path: PATH.GROUP.REMOVE_ROLES_TO_GROUP + '/' + groupId,
      url: URL_COMMON,
      body: roleNames,
    };
    return this.httpClient.delete<ResponseData<any>>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  listRolesByGroup(groupId: string) {
    const options: HttpOptions = {
      path: PATH.GROUP.LIST_ROLES_BY_GROUP + '/' + groupId,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<Role[]>>(options).pipe(
      map((response: ResponseData<Role[]>) => {
        return response;
      })
    );
  }

  downloadExcel(data: ExportExcelRequest, fileName: string) {
    const options: HttpOptions = {
      path: PATH.GROUP.EXPORT_EXCEL + '/' + fileName,
      url: URL_COMMON,
      responseType: 'blob',
      observe: 'response',
      body: { ...data },
    };
    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }
}
