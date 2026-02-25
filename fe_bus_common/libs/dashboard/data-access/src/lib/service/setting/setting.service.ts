import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  ResponseData,
} from '@mfe/service-common';
import { Setting } from 'admin/data-access';
import { LAYOUT_SETTING_MAP, PATH, URL_ADMIN } from 'dashboard-constants';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import {
  convertToFormData,
  getLocalWithTTL,
  setLocaltWithTTL,
} from 'admin/data-access';

@Injectable({
  providedIn: 'root',
})
export class SettingService {
  private readonly TTL = 24 * 60 * 60 * 1000; // TTL mặc định: 1 ngày
  private readonly CACHE_KEY = 'layout_settings';

  constructor(private httpClient: HttpClientService) {}

  /**
   * Lấy tất cả settings theo mã.
   * @param settingCodes Mảng mã cài đặt cần lấy.
   * @returns Observable<Setting[]> Danh sách cài đặt.
   */
  getSetting(settingCodes: string[]): Observable<Setting[]> {
    const options: HttpOptions = {
      path: PATH.SETTING.GET,
      url: URL_ADMIN,
      params: { settingCodes },
    };

    return this.httpClient.get<ResponseData<Setting[]>>(options).pipe(
      map((res) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      })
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
      url: URL_ADMIN,
      body: data,
    };

    return this.httpClient.post<ResponseData<Setting[]>>(options).pipe(
      map((res) => {
        if (res.status === 200) {
          this.reset();
          return;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      })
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
        console.error('Lỗi khi lấy layout settings từ API:', error);
        throw error;
      })
    );
  }

  /**
   * Lấy tất cả settings layout từ API.
   * @returns Observable<Setting[]> Danh sách cài đặt layout.
   */
  getLayoutSetting(): Observable<Setting[]> {
    const options: HttpOptions = {
      path: PATH.SETTING.GET_LAYOUT,
      url: URL_ADMIN,
    };

    return this.httpClient.get<ResponseData<Setting[]>>(options).pipe(
      map((res) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      })
    );
  }

  /**
   * Lấy tất cả settings captcha từ API.
   * @returns Observable<Setting[]> Danh sách cài đặt captcha.
   */
  getCaptchaSetting(): Observable<Setting[]> {
    const options: HttpOptions = {
      path: PATH.SETTING.GET_CAPTCHA,
      url: URL_ADMIN,
    };

    return this.httpClient.get<ResponseData<Setting[]>>(options).pipe(
      map((res) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      })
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
}
