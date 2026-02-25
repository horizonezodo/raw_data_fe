import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Router } from '@angular/router';

import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { PATH, URL_COMMON } from '../constants';
import { AuthResponse, ResourceMappingDto, SSOUrlResponse, UserProfile } from '../models';
import { LocalStorageEnum } from '../enums';

export interface LoginInfo {
  username: string;
  resource: ResourceMappingDto;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  isLoggedInSubject = new BehaviorSubject<boolean>(this.hasValidToken());

  private readonly router = inject(Router);
  private readonly httpClient = inject(HttpClientService);

  // Biến tạm thời để lưu token trước khi chọn nhánh
  private temporaryTokens: AuthResponse | null = null;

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

  /**
   * Đăng nhập lần đầu, gửi kèm captcha. Sau khi thành công sẽ lưu token vào biến tạm thời.
   * Token KHÔNG được lưu vào localStorage, chỉ lưu vào biến để truyền thủ công khi gọi API.
   */
  loginFirst(
    username: string,
    password: string,
    verifyCaptcha?: { code: string; token: string } | null,
  ) {
    const body: any = { username, password };
    if (verifyCaptcha) {
      body.verifyCaptcha = verifyCaptcha;
    }
    const options: HttpOptions = {
      path: PATH.AUTH.LOGIN,
      url: URL_COMMON,
      body,
    };
    return this.httpClient.post<AuthResponse>(options).pipe(
      map((response: AuthResponse) => {
        // Chỉ lưu token vào biến tạm thời, KHÔNG lưu vào localStorage
        this.temporaryTokens = response;

        return response;
      }),
    );
  }

  /**
   * Exchange code từ SSO callback. Sau khi thành công sẽ lưu token vào biến tạm thời.
   * Token KHÔNG được lưu vào localStorage, chỉ lưu vào biến để truyền thủ công khi gọi API.
   */
  exchangeCode(code: string) {
    const options: HttpOptions = {
      path: PATH.AUTH.EXCHANGE_CODE,
      url: URL_COMMON,
      body: { code },
    };
    return this.httpClient.post<AuthResponse>(options).pipe(
      map((response) => {
        // Chỉ lưu token vào biến tạm thời, KHÔNG lưu vào localStorage
        this.temporaryTokens = response;
        return response;
      }),
      catchError(() => {
        this.logout();
        return of(false);
      }),
    );
  }

  loginWithSSO() {
    const options: HttpOptions = {
      path: PATH.AUTH.GET_SSO_URL,
      url: URL_COMMON,
    };
    return this.httpClient.get<ResponseData<SSOUrlResponse>>(options).pipe(
      map((response) => {
        return response.data;
      }),
    );
  }

  refreshToken() {
    const refreshToken = localStorage.getItem(LocalStorageEnum.RefreshToken);
    if (!refreshToken) {
      this.logout();
      return of(false);
    }
    const options: HttpOptions = {
      path: PATH.AUTH.REFRESH_TOKEN,
      url: URL_COMMON,
      body: { refreshToken },
    };
    return this.httpClient.post<AuthResponse>(options).pipe(
      map((response) => {
        this.storeTokens(response);
        return true;
      }),
      catchError(() => {
        this.logout();
        return of(false);
      }),
    );
  }

  logout(): void {
    // Xóa token tạm thời
    this.temporaryTokens = null;
    localStorage.removeItem(LocalStorageEnum.AccessToken);
    localStorage.removeItem(LocalStorageEnum.RefreshToken);
    localStorage.removeItem(LocalStorageEnum.UserProfile);
    this.isLoggedInSubject.next(false);
    this.router.navigate(['/auth/login']);
  }

  getAccessToken(): string | null {
    // Ưu tiên lấy từ biến tạm thời, sau đó mới từ localStorage
    if (this.temporaryTokens?.access_token) {
      return this.temporaryTokens.access_token;
    }
    return localStorage.getItem(LocalStorageEnum.AccessToken);
  }

  getUserInfo() {
    const token = this.getAccessToken();
    if (!token) {
      return of(null as any);
    }

    // Decode JWT token
    const payload = this.decodeJwtToken(token);
    if (!payload) {
      return of(null as any);
    }

    // Map token payload to UserProfile
    const userProfile: UserProfile = {
      preferred_username: payload.preferred_username || '',
      given_name: payload.given_name || '',
      family_name: payload.family_name,
      name: payload.name,
      email: payload.email,
      email_verified: payload.email_verified,
    };

    return of(userProfile);
  }

  private decodeJwtToken(token: string): any {
    try {
      const payload = token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/');

      const binary = atob(payload);
      const bytes = new Uint8Array(binary.length);

      for (let i = 0; i < binary.length; i++) {
        bytes[i] = <number>binary.codePointAt(i);
      }

      const decoded = new TextDecoder('utf-8').decode(bytes);
      return JSON.parse(decoded);
    } catch {
      return null;
    }
  }

  /**
   * Lấy username từ token hiện tại (từ biến tạm thời hoặc localStorage)
   */
  getUsernameFromToken(): string | null {
    const token = this.getAccessToken();
    if (!token) {
      return null;
    }
    try {
      const payload = this.decodeJwtToken(token);
      return payload?.preferred_username || payload?.username || null;
    } catch {
      return null;
    }
  }

  /**
   * Lấy danh sách chi nhánh theo user đã đăng nhập (dùng access token)
   * @param accessToken Token để gắn vào header (nếu không truyền sẽ lấy từ biến tạm thời)
   */
  listBranch(accessToken?: string) {
    const token = accessToken || this.temporaryTokens?.access_token;
    const options: HttpOptions = {
      path: PATH.BRANCH.GET,
      url: URL_COMMON,
      isAuthentication: false, // Tắt tự động lấy từ localStorage
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
    return this.httpClient.get<ResourceMappingDto[]>(options);
  }

  /**
   * Cập nhật chi nhánh làm việc hiện tại
   * @param branchCode Mã chi nhánh
   * @param accessToken Token để gắn vào header (nếu không truyền sẽ lấy từ biến tạm thời)
   */
  updateBranch(branchCode: string, accessToken?: string) {
    const token = accessToken || this.temporaryTokens?.access_token;
    const options: HttpOptions = {
      path: `${PATH.BRANCH.UPDATE}`,
      url: URL_COMMON,
      body: { branchCode },
      isAuthentication: false, // Tắt tự động lấy từ localStorage
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
    return this.httpClient.post<{ success: boolean; message: string }>(options);
  }

  setLoginInfo(data: LoginInfo): void {
    localStorage.setItem(LocalStorageEnum.LoginInfo, JSON.stringify(data));
  }

  getLoginInfo(): LoginInfo | null {
    try {
      const data = localStorage.getItem(LocalStorageEnum.LoginInfo);
      return data ? (JSON.parse(data) as LoginInfo) : null;
    } catch {
      return null;
    }
  }

  /**
   * Lưu token vào localStorage. Chỉ gọi sau khi chọn nhánh và update branch thành công.
   */
  storeTokens(tokens?: AuthResponse): void {
    // Nếu không truyền tokens, sử dụng tokens tạm thời
    const tokensToStore = tokens || this.temporaryTokens;
    if (!tokensToStore) {
      return;
    }
    // Lưu token vào localStorage
    localStorage.setItem(LocalStorageEnum.AccessToken, tokensToStore.access_token);
    localStorage.setItem(LocalStorageEnum.RefreshToken, tokensToStore.refresh_token);
    // Xóa token tạm thời sau khi đã lưu vào localStorage
    this.temporaryTokens = null;
    this.isLoggedInSubject.next(true);
  }

  /**
   * Xóa token tạm thời khi người dùng hủy quá trình đăng nhập
   */
  clearTemporaryTokens(): void {
    this.temporaryTokens = null;
    // Xóa token khỏi localStorage vì đã không chọn nhánh
    localStorage.removeItem(LocalStorageEnum.AccessToken);
    localStorage.removeItem(LocalStorageEnum.RefreshToken);
    // localStorage.removeItem(LocalStorageEnum.DriverID)
    this.isLoggedInSubject.next(false);
  }

  hasValidToken(): boolean {
    return !!this.getAccessToken();
  }
}
