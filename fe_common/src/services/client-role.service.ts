import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { ClientRole, ClientRoleRq } from '@/interfaces/client.interface';
import { Role } from '@/interfaces/role.interface';
import { User } from '@/interfaces/user.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ClientRoleService {
  private readonly httpClient = inject(HttpClientService);

  findAll(id: string) {
    const options: HttpOptions = {
      path: PATH.CLIENT_ROLE.GET_ALL + '/' + id,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<ClientRole[]>>(options).pipe(
      map((response: ResponseData<ClientRole[]>) => {
        return response;
      })
    );
  }

  findOne(roleName: string, id: string) {
    const param = {
      roleName: roleName,
      containerId: id,
    };
    const options: HttpOptions = {
      path: PATH.CLIENT_ROLE.GET_ONE,
      url: URL_COMMON,
      params: param,
    };
    return this.httpClient.get<ResponseData<ClientRole>>(options).pipe(
      map((response: ResponseData<ClientRole>) => {
        return response;
      })
    );
  }

  create(data: ClientRoleRq) {
    const options: HttpOptions = {
      path: PATH.CLIENT_ROLE.CREATE,
      url: URL_COMMON,
      params: data,
    };
    return this.httpClient.post<ResponseData<ClientRole>>(options).pipe(
      map((response: ResponseData<ClientRole>) => {
        return response;
      })
    );
  }

  update(data: ClientRoleRq) {
    const options: HttpOptions = {
      path: PATH.CLIENT_ROLE.UPDATE,
      url: URL_COMMON,
      params: data,
    };
    return this.httpClient.put<ResponseData<ClientRole>>(options).pipe(
      map((response: ResponseData<ClientRole>) => {
        return response;
      })
    );
  }

  delete(id: string, name: string) {
    const options: HttpOptions = {
      path: PATH.CLIENT_ROLE.DELETE,
      url: URL_COMMON,
      params: {
        id: id,
        roleName: name,
      },
    };
    return this.httpClient.delete<ResponseData<ClientRole>>(options).pipe(
      map((response: ResponseData<ClientRole>) => {
        return response;
      })
    );
  }

  listUserByRole(id: string, roleName: string) {
    const options: HttpOptions = {
      path: PATH.CLIENT_ROLE.LIST_USER_BY_CLIENT_ROLE,
      url: URL_COMMON,
      params: {
        id: id,
        roleName: roleName,
      },
    };
    return this.httpClient.get<ResponseData<User[]>>(options).pipe(
      map((response: ResponseData<User[]>) => {
        return response;
      })
    );
  }

  findAllClientRoles() {
    const options: HttpOptions = {
      path: PATH.CLIENT_ROLE.LIST_ALL_CLIENT_ROLES,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<Role[]>>(options).pipe(
      map((response: ResponseData<Role[]>) => {
        return response;
      })
    );
  }

  assignServiceAccountRoles(clientId: string, roleNames: string[]) {
    const options: HttpOptions = {
      path: PATH.CLIENT_ROLE.ASSIGN_SERVICE_ACCOUNT_ROLES,
      url: URL_COMMON,
      params: {
        clientId: clientId,
      },
      body: roleNames,
    };
    return this.httpClient.post<ResponseData<ClientRole[]>>(options).pipe(
      map((response: ResponseData<ClientRole[]>) => {
        return response;
      })
    );
  }

  unAssignServiceAccountRoles(clientId: string, roleNames: string[]) {
    const options: HttpOptions = {
      path: PATH.CLIENT_ROLE.UN_ASSIGN_SERVICE_ACCOUNT_ROLES,
      url: URL_COMMON,
      params: {
        clientId: clientId,
      },
      body: roleNames,
    };
    return this.httpClient.post<ResponseData<ClientRole[]>>(options).pipe(
      map((response: ResponseData<ClientRole[]>) => {
        return response;
      })
    );
  }

  getServiceAccountRoles(clientId: string) {
    const options: HttpOptions = {
      path: PATH.CLIENT_ROLE.LIST_SERVICE_ACCOUNT_ROLES,
      url: URL_COMMON,
      params: {
        clientId: clientId,
      },
    };
    return this.httpClient.get<ResponseData<ClientRole[]>>(options).pipe(
      map((response: ResponseData<ClientRole[]>) => {
        return response;
      })
    );
  }
}
