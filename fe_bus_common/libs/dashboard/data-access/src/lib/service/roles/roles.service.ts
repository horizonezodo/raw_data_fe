import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, ResponseData } from '@mfe/service-common';
import { PATH, URL_ADMIN } from 'dashboard-constants';
import { Role, Users } from 'admin/data-access';


@Injectable({
  providedIn: 'root'
})
export class RolesService {

  constructor(private httpClient: HttpClientService) {
  }

  findAll() {
    const options: HttpOptions = {
      path: PATH.ROLE.GET_ALL,
      url: URL_ADMIN
    };
    return this.httpClient.get<ResponseData<Role[]>>(options).pipe(
      map((response: ResponseData<Role[]>) => {
        return response;
      })
    );
  };

  findOne(roleName: string) {
    const options: HttpOptions = {
      path: PATH.ROLE.GET_ONE + '/' + roleName,
      url: URL_ADMIN
    };
    return this.httpClient.get<ResponseData<Role>>(options).pipe(
      map((response: ResponseData<Role>) => {
        return response;
      })
    );
  }


  create(data: Role) {

    const options: HttpOptions = {
      path: PATH.ROLE.CREATE,
      url: URL_ADMIN,
      params: data
    };
    return this.httpClient.post<ResponseData<Role>>(options).pipe(
      map((response: ResponseData<Role>) => {
        return response;
      })
    );
  }

  update(data: Role) {
    const options: HttpOptions = {
      path: PATH.ROLE.UPDATE,
      url: URL_ADMIN,
      params: data
    };
    return this.httpClient.put<ResponseData<Role>>(options).pipe(
      map((response: ResponseData<Role>) => {
        return response;
      })
    );
  }


  delete(roleName: string) {
    const options: HttpOptions = {
      path: PATH.ROLE.DELETE + '/' + roleName,
      url: URL_ADMIN
    };
    return this.httpClient.delete<ResponseData<Role>>(options).pipe(
      map((response: ResponseData<Role>) => {
        return response;
      })
    );
  }

  listUserByRole(roleName: string) {
    const options: HttpOptions = {
      path: PATH.ROLE.LIST_USER_BY_ROLE + '/' + roleName,
      url: URL_ADMIN
    };
    return this.httpClient.get<ResponseData<Users[]>>(options).pipe(
      map((response: ResponseData<Users[]>) => {
        return response;
      })
    );
  };

}
