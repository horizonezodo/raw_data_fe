import { PATH } from '@/constants/path.constant';
import { LAYOUT_SETTING_MAP } from '@/constants/setting.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { ItemReportHomeDashboard, SecurityConfig, Setting } from '@/interfaces/setting.interface';
import { inject, Injectable } from '@angular/core';
import {
  convertToFormData,
  getLocalWithTTL,
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
  setLocaltWithTTL,
} from '@epas/core';
import { catchError, map, Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SettingService {
  private readonly TTL = 24 * 60 * 60 * 1000; // TTL mặc định: 1 ngày
  private readonly CACHE_KEY = 'layout_settings';

  private readonly httpClient = inject(HttpClientService);

  /**
   * Lấy tất cả settings theo mã.
   * @param settingCodes Mảng mã cài đặt cần lấy.
   * @returns Observable<Setting[]> Danh sách cài đặt.
   */
  getSetting(settingCodes: string[]): Observable<Setting[]> {
    const options: HttpOptions = {
      path: PATH.SETTING.GET,
      url: URL_COMMON,
      params: { settingCodes },
    };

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
   * Lấy tất cả settings layout từ API hoặc cache.
   * @returns Observable<Record<string, string>> Dữ liệu settings dạng map.
   */
  getLayoutSettingWithCache(): Observable<Record<string, string>> {
    const cachedData = getLocalWithTTL<Record<string, string>>(this.CACHE_KEY);
    if (cachedData) {
      // Nếu cache còn hiệu lực, trả về cache
      return of(cachedData);
    }

    // Gọi API nếu cache không tồn tại hoặc hết hạn
    return this.getLayoutSetting().pipe(
      map((settings) => {
        const settingsMap = convertToFormData(settings, LAYOUT_SETTING_MAP);
        setLocaltWithTTL(this.CACHE_KEY, settingsMap, this.TTL); // Lưu vào cache
        return settingsMap;
      }),
      catchError((error) => {
        throw error;
      }),
    );
  }

  /**
   * Lấy tất cả settings layout từ API.
   * @returns Observable<Setting[]> Danh sách cài đặt layout.
   */
  getLayoutSetting(): Observable<Setting[]> {
    const options: HttpOptions = {
      path: PATH.SETTING.GET_LAYOUT,
      url: URL_COMMON,
    };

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
   * Khởi tạo layout settings bằng cách tải dữ liệu vào cache.
   */
  init(): void {
    this.getLayoutSettingWithCache().subscribe({
      next: (settings) => {
        console.log('Layout settings initialized:', settings);
      },
      error: (err) => {
        console.error('Error initializing layout settings:', err);
      },
    });
  }

  /**
   * Reset layout settings: xóa cache cũ và khởi tạo lại.
   */
  reset(): void {
    console.log('Resetting layout settings...');
    localStorage.removeItem(this.CACHE_KEY); // Xóa cache cũ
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
