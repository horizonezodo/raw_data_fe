import { Observable } from "rxjs";
import { inject, Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";

import { HttpOptions } from "../interfaces/http.interface";
import { LocalStorageEnum } from "../enums/local-storage.enum";
import { Verbs } from "../enums/http.enum";
import { getTenantId } from "../utils/local-storage.util";

@Injectable({ providedIn: "root" })
export class HttpClientService {
  private readonly http = inject(HttpClient);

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
    const customHeaders = options.headers ?? {};
    options.headers = {};
    options.isAuthentication = options.isAuthentication ?? true;
    if (options.isAuthentication) {
      const tenantId = getTenantId();
      if (tenantId) {
        options.headers["X-Tenant-Id"] = tenantId;
      }
      const token = localStorage.getItem(LocalStorageEnum.AccessToken);
      if (token) {
        options.headers["Authorization"] = `Bearer ${token}`;
      }
    }
    // Chỉ tắt loading khi explicitly set isLoading = false
    if (options.isLoading === false) {
      options.headers["loading"] = "false";
    }

    // Chỉ tắt exception khi explicitly set autoException = false
    if (options.autoException === false) {
      options.headers["exception"] = "false";
    }

    // Custom headers sẽ ghi đè lên default headers
    options.headers = { ...options.headers, ...customHeaders };

    return this.http.request(verb, `${options.url ?? ""}/${options.path}`, {
      body: options.body,
      headers: options.headers,
      params: options.params ?? null,
      responseType: options.responseType || "json",
      observe: options.observe || "body",
      reportProgress: options?.reportProgress,
    });
  }
}
