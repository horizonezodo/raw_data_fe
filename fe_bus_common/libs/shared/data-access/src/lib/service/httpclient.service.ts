import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { HttpOptions } from '@mfe/service-common';
import { LocalStorageEnum } from '../enums';


export enum Verbs {
  GET = 'GET',
  PUT = 'PUT',
  POST = 'POST',
  DELETE = 'DELETE'
}

@Injectable({ providedIn: 'root' })
export class HttpClientService {
  constructor(
    private http: HttpClient
    // private localStorage: LocalStorageManagerService,
  ) {
  }

  get<T>(options: HttpOptions): Observable<T> {
    return this.httpCall(Verbs.GET, options);
  }

  delete<T>(options: HttpOptions): Observable<T> {
    return this.httpCall(Verbs.DELETE, options);
  }

  post<T>(options: HttpOptions): Observable<T> {
    return this.httpCall(Verbs.POST, options);
  }

  put<T>(options: HttpOptions): Observable<T> {
    return this.httpCall(Verbs.PUT, options);
  }

  httpCall(verb: Verbs, options: HttpOptions): Observable<any> {
    // Setup default values
    options.reportProgress = options.reportProgress ?? false;
    options.body = options.body ?? null;
    options.headers = options.headers ?? {};
    options.isAuthentication = options.isAuthentication ?? true;
    if (options.isAuthentication) {
        options.headers = { ...options.headers, Authorization: `Bearer ${localStorage.getItem(LocalStorageEnum.Token)}`};
    }
    if (options.isLoading == false) {
      options.headers = { ...options.headers, 'loading': 'false' };
    }

    if (options.autoException == false) {
      options.headers = { ...options.headers, 'exception': 'false' };
    }

    return this.http.request(verb, `${options.url ?? ''}/${options.path}`, {
      body: options.body,
      headers: options.headers,
      params: options.params ?? null,
      responseType: options.responseType || 'json',
      observe: options.observe || 'body',
      reportProgress: options?.reportProgress
    });
  }


}
