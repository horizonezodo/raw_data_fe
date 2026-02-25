import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { Role } from '@/interfaces/role.interface';
import { User } from '@/interfaces/user.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class RolesService {
  private readonly httpClient = inject(HttpClientService);

  findAll() {
    const options: HttpOptions = {
      path: PATH.ROLE.GET_ALL,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<Role[]>>(options).pipe(
      map((response: ResponseData<Role[]>) => {
        return response;
      })
    );
  }

  findOne(roleName: string) {
    const options: HttpOptions = {
      path: PATH.ROLE.GET_ONE + '/' + roleName,
      url: URL_COMMON,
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
      url: URL_COMMON,
      params: data,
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
      url: URL_COMMON,
      params: data,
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
      url: URL_COMMON,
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
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<User[]>>(options).pipe(
      map((response: ResponseData<User[]>) => {
        return response;
      })
    );
  }
}
