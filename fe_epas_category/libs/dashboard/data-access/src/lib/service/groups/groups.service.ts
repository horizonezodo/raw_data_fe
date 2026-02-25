import {Injectable} from '@angular/core';
import {map} from 'rxjs';
import {HttpClientService, HttpOptions, ResponseData} from '@mfe/service-common';
import {PATH, URL_ADMIN} from 'dashboard-constants';
import {Group, Role, Users} from 'admin/data-access';


@Injectable({
  providedIn: 'root'
})
export class GroupsService {

  constructor(private httpClient: HttpClientService) {
  }

  findAll() {
    const options: HttpOptions = {
      path: PATH.GROUP.GET_ALL,
      url: URL_ADMIN
    };
    return this.httpClient.get<ResponseData<Group[]>>(options).pipe(
      map((response: ResponseData<Group[]>) => {
        return response;
      })
    );
  };

  findOne(id: string) {
    const options: HttpOptions = {
      path: PATH.GROUP.GET_ONE + '/' + id,
      url: URL_ADMIN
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
      url: URL_ADMIN,
      params: {groupName}
    };
    return this.httpClient.post<ResponseData<Group>>(options).pipe(
      map((response: ResponseData<Group>) => {
        return response;
      })
    );
  }

  update(id: string, groupName: string) {
    const options: HttpOptions = {
      path: PATH.GROUP + "/" + id,
      url: URL_ADMIN,
      params: {groupName}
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
      url: URL_ADMIN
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
      url: URL_ADMIN
    };
    return this.httpClient.get<ResponseData<Users[]>>(options).pipe(
      map((response: ResponseData<Users[]>) => {
        return response;
      })
    );
  };

  addMembersToGroup(groupId: string, userIds: string[] ) {
    const options: HttpOptions = {
      path: PATH.GROUP.ADD_MEMBERS_TO_GROUP + '/' + groupId,
      url: URL_ADMIN,
      body: userIds
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  };

  leaveMembersToGroup(groupId: string, userIds: string[] ) {
    const options: HttpOptions = {
      path: PATH.GROUP.LEAVE_MEMBERS_TO_GROUP + '/' + groupId,
      url: URL_ADMIN,
      body: userIds
    };
    return this.httpClient.delete<ResponseData<any>>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  };

  addRolesToGroup(groupId: string, roleNames: string[] ) {
    const options: HttpOptions = {
      path: PATH.GROUP.ADD_ROLES_TO_GROUP + '/' + groupId,
      url: URL_ADMIN,
      body: roleNames
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  };

  removeRolesToGroup(groupId: string, roleNames: string[] ) {
    const options: HttpOptions = {
      path: PATH.GROUP.REMOVE_ROLES_TO_GROUP + '/' + groupId,
      url: URL_ADMIN,
      body: roleNames
    };
    return this.httpClient.delete<ResponseData<any>>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  };

  listRolesByGroup(groupId: string) {
    const options: HttpOptions = {
      path: PATH.GROUP.LIST_ROLES_BY_GROUP + '/' + groupId,
      url: URL_ADMIN
    };
    return this.httpClient.get<ResponseData<Role[]>>(options).pipe(
      map((response: ResponseData<Role[]>) => {
        return response;
      })
    );
  };
}
