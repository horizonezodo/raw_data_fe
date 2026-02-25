import { inject, Injectable } from '@angular/core';
import { Observable, of, Subject, fromEvent } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';

import { ItemReportHomeDashboard, SecurityConfig, Setting } from '../models';
import { URL_COMMON, PATH } from '../constants';
import { getLocalWithTTL, setLocaltWithTTL } from '../utils';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { AppConfigService } from './app-config.service';

@Injectable({
  providedIn: 'root',
})
export class SettingService {
  private readonly TTL = 24 * 60 * 60 * 1000; // TTL mặc định: 1 ngày
  private readonly CACHE_KEY = 'layout_settings';
  private readonly storageChangeSubject = new Subject<Record<string, string> | null>();

  httpClient = inject(HttpClientService);
  appConfigService = inject(AppConfigService);

  /**
   * Lấy settings.
   * @param settingCodes Mảng mã cài đặt.
   * @param accessToken (Optional) Token truyền tay dùng cho luồng Login khi chưa lưu storage.
   */
  getSetting(settingCodes: string[], accessToken?: string): Observable<Setting[]> {
    const options: HttpOptions = {
      path: PATH.SETTING.GET,
      url: URL_COMMON,
      params: { settingCodes },
    };

    // Nếu có accessToken (luồng login), set header thủ công và tắt authen mặc định
    if (accessToken) {
      options.isAuthentication = false;
      options.headers = {
        Authorization: `Bearer ${accessToken}`,
      };
    }

    return this.httpClient.get<ResponseData<Setting[]>>(options).pipe(
      map((res) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      }),
    );
  }

  /**
   * Tạo hoặc cập nhật cài đặt.
   * @param data Danh sách cài đặt cần cập nhật.
   * @returns Observable<void>
   */
  createOrUpdateSetting(data: Setting[]): Observable<void> {
    const options: HttpOptions = {
      path: PATH.SETTING.UPDATE,
      url: URL_COMMON,
      body: data,
    };

    return this.httpClient.post<ResponseData<Setting[]>>(options).pipe(
      map((res) => {
        if (res.status === 200) {
          this.reset();
          return;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      }),
    );
  }

  /**
   * Lấy tất cả app config từ AppConfigService hoặc cache.
   * @returns Observable<Record<string, string>> Dữ liệu settings dạng map.
   */
  getAppConfigWithCache(tenantId?: string): Observable<Record<string, string>> {
    const cachedData = getLocalWithTTL<Record<string, string>>(this.CACHE_KEY);

    if (cachedData) {
      // Nếu cache còn hiệu lực, trả về cache
      return of(cachedData);
    }

    // Fallback: Lấy từ AppConfigService
    const layoutSettings = this.appConfigService.getLayoutSettings();
    if (layoutSettings) {
      setLocaltWithTTL(this.CACHE_KEY, layoutSettings, this.TTL);
      this.storageChangeSubject.next(layoutSettings);
      return of(layoutSettings);
    }

    return of({});
  }

  /**
   * @deprecated Use getAppConfigWithCache() instead
   */
  getLayoutSettingWithCache(tenantId?: string): Observable<Record<string, string>> {
    console.warn('SettingService.getLayoutSettingWithCache() is deprecated. Use getAppConfigWithCache() instead.');
    return this.getAppConfigWithCache(tenantId);
  }

  /**
   * Lắng nghe thay đổi của app config trong localStorage.
   * @returns Observable<Record<string, string> | null> Dữ liệu settings khi có thay đổi.
   */
  watchAppConfig(): Observable<Record<string, string> | null> {
    // Lắng nghe storage event (hoạt động giữa các tab/window)
    const storageEvent$ = fromEvent<StorageEvent>(globalThis, 'storage').pipe(
      map((event) => {
        if (event.key === this.CACHE_KEY) {
          return getLocalWithTTL<Record<string, string>>(this.CACHE_KEY);
        }
        return null;
      }),
    );

    // Kết hợp với Subject để notify trong cùng tab
    const subject$ = this.storageChangeSubject.asObservable();

    // Trả về giá trị ban đầu và lắng nghe thay đổi
    return new Observable((observer) => {
      // Emit giá trị ban đầu
      const initialData = getLocalWithTTL<Record<string, string>>(this.CACHE_KEY);
      observer.next(initialData);

      // Subscribe vào storage event (giữa các tab)
      const storageSub = storageEvent$.subscribe(observer);

      // Subscribe vào Subject (trong cùng tab)
      const subjectSub = subject$.subscribe(observer);

      // Cleanup
      return () => {
        storageSub.unsubscribe();
        subjectSub.unsubscribe();
      };
    });
  }

  /**
   * @deprecated Use watchAppConfig() instead
   */
  watchLayoutSettings(): Observable<Record<string, string> | null> {
    console.warn('SettingService.watchLayoutSettings() is deprecated. Use watchAppConfig() instead.');
    return this.watchAppConfig();
  }

  /**
   * Lấy tất cả settings layout từ API.
   * @deprecated This method is no longer needed. Use AppConfigService.getLayoutSettings() instead.
   * @returns Observable<Setting[]> Danh sách cài đặt layout.
   */
  getLayoutSetting(tenantId?: string): Observable<Setting[]> {
    console.warn('SettingService.getLayoutSetting() is deprecated. Use AppConfigService instead.');
    return of([]);
  }

  /**
   * Khởi tạo app config bằng cách tải dữ liệu vào cache.
   */
  init(): void {
    this.getAppConfigWithCache().pipe(tap(() => {})).subscribe({
      error: (err) => {
        console.error('Error initializing app config:', err);
      },
    });
  }

  /**
   * Reset app config: xóa cache cũ và khởi tạo lại.
   */
  reset(): void {
    localStorage.removeItem(this.CACHE_KEY); // Xóa cache cũ
    this.storageChangeSubject.next(null); // Notify xóa cache
    this.init(); // Khởi tạo lại
  }

  /**
   * Lấy cấu hình bảo mật từ API Keycloak.
   * @returns Observable<SecurityConfig> Cấu hình bảo mật.
   */
  getSecurityConfig(): Observable<SecurityConfig> {
    const options: HttpOptions = {
      path: PATH.SETTING.SECURITY_CONFIG,
      url: URL_COMMON,
    };

    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((res) => {
        if (res.status === 200) {
          return res.data || {};
        }
        throw new Error(res.message || 'Có lỗi xảy ra khi lấy cấu hình bảo mật');
      }),
      catchError((error) => {
        console.error('Error getting security config:', error);
        throw error;
      }),
    );
  }

  /**
   * Cập nhật cấu hình bảo mật qua API Keycloak.
   * @param config Cấu hình bảo mật cần cập nhật.
   * @returns Observable<void>
   */
  updateSecurityConfig(config: SecurityConfig): Observable<void> {
    const options: HttpOptions = {
      path: PATH.SETTING.SECURITY_CONFIG,
      url: URL_COMMON,
      body: config,
    };

    return this.httpClient.put<ResponseData<SecurityConfig>>(options).pipe(
      map((res) => {
        if (res.status === 200) {
          return;
        }
        throw new Error(res.message || 'Có lỗi xảy ra khi cập nhật cấu hình bảo mật');
      }),
      catchError((error) => {
        console.error('Error updating security config:', error);
        throw error;
      }),
    );
  }

  getDashboardList(params: any): Observable<PageResponse<ItemReportHomeDashboard[]>> {
    const options: HttpOptions = {
      path: PATH.SETTING.DASHBOARD_LIST,
      url: URL_COMMON,
      params: params,
    };

    return this.httpClient.get<ResponseData<PageResponse<ItemReportHomeDashboard[]>>>(options).pipe(
      map((res) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      }),
    );
  }

  deleteSetting(settingCode: string) {
    const options: HttpOptions = {
      path: PATH.SETTING.DELETE,
      url: URL_COMMON,
      params: {
        settingCode,
      },
    };

    return this.httpClient.delete<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }
}
