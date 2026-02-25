import {Injectable} from '@angular/core';
import {map} from 'rxjs';
import {HttpClientService, HttpOptions, ResponseData} from '@mfe/service-common';
import {PATH, URL_ADMIN} from 'dashboard-constants';
import {ClientRole, ClientRoleRq, Role, Users} from "admin/data-access";


@Injectable({
  providedIn: 'root'
})
export class ClientRoleService {

  constructor(private httpClientService: HttpClientService) {
  }

  findAll(id: string) {
    const options: HttpOptions = {
      path: PATH.CLIENT_ROLE.GET_ALL + '/' + id,
      url: URL_ADMIN
    };
    return this.httpClientService.get<ResponseData<ClientRole[]>>(options).pipe(
      map((response: ResponseData<ClientRole[]>) => {
        return response;
      })
    );
  };

  findOne(roleName: string, id: string) {
    const param = {
      roleName: roleName,
      containerId: id
    }
    const options: HttpOptions = {
      path: PATH.CLIENT_ROLE.GET_ONE,
      url: URL_ADMIN,
      params: param
    };
    return this.httpClientService.get<ResponseData<ClientRole>>(options).pipe(
      map((response: ResponseData<ClientRole>) => {
        return response;
      })
    );
  }


  create(data: ClientRoleRq) {
    const options: HttpOptions = {
      path: PATH.CLIENT_ROLE.CREATE,
      url: URL_ADMIN,
      params: data
    };
    return this.httpClientService.post<ResponseData<ClientRole>>(options).pipe(
      map((response: ResponseData<ClientRole>) => {
        return response;
      })
    );
  }

  update(data: ClientRoleRq) {
    const options: HttpOptions = {
      path: PATH.CLIENT_ROLE.UPDATE,
      url: URL_ADMIN,
      params: data
    };
    return this.httpClientService.put<ResponseData<ClientRole>>(options).pipe(
      map((response: ResponseData<ClientRole>) => {
        return response;
      })
    );
  }


  delete(id: string, name: string) {
    const options: HttpOptions = {
      path: PATH.CLIENT_ROLE.DELETE,
      url: URL_ADMIN,
      params: {
        id: id,
        roleName: name
      }
    };
    return this.httpClientService.delete<ResponseData<ClientRole>>(options).pipe(
      map((response: ResponseData<ClientRole>) => {
        return response;
      })
    );
  }

  listUserByRole(id: string, roleName: string) {
    const options: HttpOptions = {
      path: PATH.CLIENT_ROLE.LIST_USER_BY_CLIENT_ROLE,
      url: URL_ADMIN,
      params: {
        id: id,
        roleName: roleName
      }
    };
    return this.httpClientService.get<ResponseData<Users[]>>(options).pipe(
      map((response: ResponseData<Users[]>) => {
        return response;
      })
    );
  };

  findAllClientRoles() {
    const options: HttpOptions = {
      path: PATH.CLIENT_ROLE.LIST_ALL_CLIENT_ROLES,
      url: URL_ADMIN
    };
    return this.httpClientService.get<ResponseData<Role[]>>(options).pipe(
      map((response: ResponseData<Role[]>) => {
        return response;
      })
    );
  };

  assignServiceAccountRoles(clientId: string, roleNames: string[]) {
    const options: HttpOptions = {
      path: PATH.CLIENT_ROLE.ASSIGN_SERVICE_ACCOUNT_ROLES,
      url: URL_ADMIN,
      params: {
        clientId: clientId
      },
      body: roleNames
    };
    return this.httpClientService.post<ResponseData<ClientRole[]>>(options).pipe(
      map((response: ResponseData<ClientRole[]>) => {
        return response;
      })
    );
  };

  unAssignServiceAccountRoles(clientId: string, roleNames: string[]) {
    const options: HttpOptions = {
      path: PATH.CLIENT_ROLE.UN_ASSIGN_SERVICE_ACCOUNT_ROLES,
      url: URL_ADMIN,
      params: {
        clientId: clientId
      },
      body: roleNames
    };
    return this.httpClientService.post<ResponseData<ClientRole[]>>(options).pipe(
      map((response: ResponseData<ClientRole[]>) => {
        return response;
      })
    );
  };


  getServiceAccountRoles(clientId: string) {
    const options: HttpOptions = {
      path: PATH.CLIENT_ROLE.LIST_SERVICE_ACCOUNT_ROLES,
      url: URL_ADMIN,
      params: {
        clientId: clientId
      }
    };
    return this.httpClientService.get<ResponseData<ClientRole[]>>(options).pipe(
      map((response: ResponseData<ClientRole[]>) => {
        return response;
      })
    );
  };
}
