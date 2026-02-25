import { Injectable } from '@angular/core';
import { BehaviorSubject, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from 'environment';
import { Router } from '@angular/router';
import { HttpClientService, HttpOptions } from '@mfe/service-common';
import { PATH, URL_ADMIN } from 'dashboard-constants';
import {
  AuthResponse,
  ResourceMappingDto,
  LoginDto,
  UserProfile,
} from '../../models';

const STORAGE_AUTH_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  LOGIN_INFO: 'login_info',
};

export interface LoginInfo {
  username: string;
  resource: ResourceMappingDto;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  isLoggedInSubject = new BehaviorSubject<boolean>(this.hasValidToken());

  constructor(private router: Router, private httpClient: HttpClientService) {}

  init(): Promise<void> {
    return new Promise((resolve) => {
      if (this.hasValidToken()) {
        resolve();
      } else {
        this.refreshToken().subscribe({
          next: (success) => {
            this.isLoggedInSubject.next(success);
            if (!success) this.router.navigate(['/auth/login']);
            resolve();
          },
          error: () => {
            this.isLoggedInSubject.next(false);
            this.router.navigate(['/auth/login']);
            resolve();
          },
        });
      }
    });
  }

  login(username: string, password: string, branchCode: string) {
    const loginData: LoginDto = { username, password, branchCode };
    const options: HttpOptions = {
      path: PATH.AUTH.LOGIN,
      url: URL_ADMIN,
      body: loginData,
    };
    return this.httpClient.post<AuthResponse>(options).pipe(
      map((response: AuthResponse) => {
        this.storeTokens(response);
        this.isLoggedInSubject.next(true);
        return response;
      })
    );
  }

  refreshToken() {
    const refreshToken = localStorage.getItem(STORAGE_AUTH_KEYS.REFRESH_TOKEN);
    if (!refreshToken) {
      this.logout();
      return of(false);
    }
    const options: HttpOptions = {
      path: PATH.AUTH.REFRESH_TOKEN,
      url: URL_ADMIN,
      body: { refreshToken },
    };
    return this.httpClient.post<AuthResponse>(options).pipe(
      map((response) => {
        this.storeTokens(response);
        this.isLoggedInSubject.next(true);
        return true;
      }),
      catchError(() => {
        this.logout();
        return of(false);
      })
    );
  }

  logout(): void {
    localStorage.removeItem(STORAGE_AUTH_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_AUTH_KEYS.REFRESH_TOKEN);
    this.isLoggedInSubject.next(false);
    this.router.navigate(['/auth/login']);
  }

  getAccessToken(): string | null {
    return localStorage.getItem(STORAGE_AUTH_KEYS.ACCESS_TOKEN);
  }

  getUserInfo() {
    const options: HttpOptions = {
      path: PATH.AUTH.USER_PROFILE,
      url: URL_ADMIN,
    };
    return this.httpClient.get<UserProfile>(options).pipe(
      map((response: UserProfile) => {
        return response;
      })
    );
  }

  getBranch(dto: LoginDto) {
    const options: HttpOptions = {
      path: PATH.AUTH.LIST_BRANCH,
      url: URL_ADMIN,
      body: dto,
    };
    return this.httpClient.post<ResourceMappingDto[]>(options);
  }

  setLoginInfo(data: LoginInfo): void {
    localStorage.setItem(STORAGE_AUTH_KEYS.LOGIN_INFO, JSON.stringify(data));
  }

  getLoginInfo(): LoginInfo | null {
    try {
      const data = localStorage.getItem(STORAGE_AUTH_KEYS.LOGIN_INFO);
      return data ? (JSON.parse(data) as LoginInfo) : null;
    } catch {
      return null;
    }
  }

  private storeTokens(tokens: AuthResponse): void {
    localStorage.setItem(STORAGE_AUTH_KEYS.ACCESS_TOKEN, tokens.access_token);
    localStorage.setItem(STORAGE_AUTH_KEYS.REFRESH_TOKEN, tokens.refresh_token);
  }

  hasValidToken(): boolean {
    return !!this.getAccessToken();
  }
}
