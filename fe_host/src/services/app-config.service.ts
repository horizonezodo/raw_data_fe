import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { getTenantId, HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { AppConfig, AppConfigStorage } from '../models/app-config.interface';
import { PATH, URL_COMMON, APP_CONFIG_MAP } from '../constants';
import { convertToFormData } from '../utils';
import { LocalStorageEnum } from '../enums';

/**
 * Service quản lý cấu hình app (layout, captcha, multitenancy)
 * Được load 1 lần khi app khởi động và lưu vào localStorage (không có TTL)
 */
@Injectable({
  providedIn: 'root',
})
export class AppConfigService {
  private readonly httpClient = inject(HttpClientService);
  private readonly STORAGE_KEY = LocalStorageEnum.AppConfig;

  /**
   * Default config khi API lỗi
   */
  private readonly DEFAULT_CONFIG: AppConfigStorage = {
    captcha: { enabled: false },
    multitenancy: { enabled: false },
  };

  /**
   * Convert flat object với dot notation sang nested structure
   * Ví dụ: { "layout.systemName": "EPAS" } => { layout: { systemName: "EPAS" } }
   */
  private convertToNested(flatConfig: Record<string, string>): any {
    const nested: any = {};

    Object.keys(flatConfig).forEach((key) => {
      const value = flatConfig[key];
      const parts = key.split('.');
      let current = nested;

      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (i === parts.length - 1) {
          // Last part - set value
          current[part] = value;
        } else {
          // Create nested object if not exists
          if (!current[part]) {
            current[part] = {};
          }
          current = current[part];
        }
      }
    });

    return nested;
  }

  /**
   * Load app config từ API và lưu vào localStorage
   * Được gọi trong APP_INITIALIZER khi app khởi động
   */
  async loadAppConfig(): Promise<void> {
    try {
      const tenantId = getTenantId() || 'MASTER';

      const options: HttpOptions = {
        path: PATH.APP_CONFIG.GET,
        url: URL_COMMON,
        headers: {
          'X-Tenant-ID': tenantId,
        },
      };

      const response = await firstValueFrom(this.httpClient.get<ResponseData<AppConfig>>(options));

      if (response.status === 200 && response.data) {
        // Convert layoutSettings array sang map với dot notation
        const flatConfig = convertToFormData(response.data.layoutSettings, APP_CONFIG_MAP);

        // Convert sang nested structure
        const nestedConfig = this.convertToNested(flatConfig);

        // Merge với captcha và multitenancy
        const appConfigStorage: AppConfigStorage = {
          ...nestedConfig,
          captcha: { enabled: response.data.captchaEnabled },
          multitenancy: { enabled: response.data.multitenancyEnabled },
        };

        // Lưu vào localStorage (KHÔNG có TTL)
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(appConfigStorage));
      } else {
        // API trả về không thành công, dùng default config
        this.saveDefaultConfig();
      }
    } catch (error) {
      console.error('Error loading app config:', error);
      // Dùng default config để app vẫn khởi động được
      this.saveDefaultConfig();
    }
  }

  /**
   * Lưu default config vào localStorage
   */
  private saveDefaultConfig(): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.DEFAULT_CONFIG));
  }

  /**
   * Lấy toàn bộ app config từ localStorage
   */
  getAppConfig(): AppConfigStorage {
    try {
      const configStr = localStorage.getItem(this.STORAGE_KEY);
      if (!configStr) {
        return this.DEFAULT_CONFIG;
      }
      return JSON.parse(configStr) as AppConfigStorage;
    } catch {
      return this.DEFAULT_CONFIG;
    }
  }

  /**
   * Lấy layout settings
   */
  getLayoutSettings(): Record<string, string> | undefined {
    const config = this.getAppConfig();
    return config.layout as any;
  }

  /**
   * Check xem captcha có được enable không
   */
  isCaptchaEnabled(): boolean {
    const config = this.getAppConfig();
    return config.captcha?.enabled || false;
  }

  /**
   * Check xem multitenancy có được enable không
   */
  isMultitenancyEnabled(): boolean {
    const config = this.getAppConfig();
    return config.multitenancy?.enabled || false;
  }

  /**
   * Check xem SSO có được enable không
   */
  isSsoEnabled(): boolean {
    const config = this.getAppConfig();
    const enabled = config.sso?.enabled;
    // Handle both boolean and string "1"/"0"
    return enabled === true || enabled === '1';
  }

  /**
   * Check xem single session only có được enable không
   */
  isSingleSessionOnly(): boolean {
    const config = this.getAppConfig();
    const enabled = config.auth?.singleSessionOnly?.enabled;
    // Handle both boolean and string "1"/"0"
    return enabled === true || enabled === '1';
  }

  /**
   * Xóa app config khỏi localStorage
   * Sử dụng khi cần reset hoặc reload config
   */
  clearAppConfig(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }
}
