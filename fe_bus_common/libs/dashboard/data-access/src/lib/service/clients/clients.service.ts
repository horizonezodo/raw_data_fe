import { Injectable } from '@angular/core';
import {BehaviorSubject, map} from 'rxjs';
import { HttpClientService, HttpOptions, ResponseData } from '@mfe/service-common';
import { PATH, URL_ADMIN } from 'dashboard-constants';
import {Client, ClientRq} from "admin/data-access";



@Injectable({
  providedIn: 'root'
})
export class ClientsService {
  isClientSecret = new BehaviorSubject<any>(null);
  currentClientSecret = this.isClientSecret.asObservable();
  constructor(private httpClient: HttpClientService) {
  }

  changeIsClientSecret(secret: any): void {
    this.isClientSecret.next(secret);
  }
  findAll() {
    const options: HttpOptions = {
      path: PATH.CLIENT.GET_ALL,
      url: URL_ADMIN
    };
    return this.httpClient.get<ResponseData<Client[]>>(options).pipe(
      map((response: ResponseData<Client[]>) => {
        return response;
      })
    );
  };

  findOne(id: string) {
    const options: HttpOptions = {
      path: PATH.CLIENT.GET_ONE + '/' + id,
      url: URL_ADMIN
    };
    return this.httpClient.get<ResponseData<Client>>(options).pipe(
      map((response: ResponseData<Client>) => {
        return response;
      })
    );
  }


  create(data: ClientRq) {
    const options: HttpOptions = {
      path: PATH.CLIENT.CREATE,
      url: URL_ADMIN,
      body: data
    };
    return this.httpClient.post<ResponseData<Client>>(options).pipe(
      map((response: ResponseData<Client>) => {
        return response;
      })
    );
  }

  update(id: string, data: ClientRq) {
    const options: HttpOptions = {
      path: PATH.CLIENT.UPDATE + '/' + id,
      url: URL_ADMIN,
      body: data
    };
    return this.httpClient.put<ResponseData<Client>>(options).pipe(
      map((response: ResponseData<Client>) => {
        return response;
      })
    );
  }


  delete(id: string) {
    const options: HttpOptions = {
      path: PATH.CLIENT.DELETE + '/' + id,
      url: URL_ADMIN
    };
    return this.httpClient.delete<ResponseData<Client>>(options).pipe(
      map((response: ResponseData<Client>) => {
        return response;
      })
    );
  }


}
