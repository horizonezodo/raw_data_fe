import { Setting } from './setting.interface';

/**
 * Response từ API /api/setting/app-config
 */
export interface AppConfig {
  layoutSettings: Setting[];
  captchaEnabled: boolean;
  multitenancyEnabled: boolean;
}

/**
 * Data được lưu vào localStorage với cấu trúc nested (có cấp cha con)
 *
 * Ví dụ:
 * {
 *   "captcha": { "enabled": true },
 *   "multitenancy": { "enabled": false },
 *   "sso": { "enabled": true },
 *   "auth": {
 *     "singleSessionOnly": { "enabled": false }
 *   },
 *   "layout": {
 *     "systemName": "EPAS",
 *     "supportPhone": "0123456789",
 *     ...
 *   }
 * }
 */
export interface AppConfigStorage {
  captcha?: {
    enabled: boolean;
  };
  multitenancy?: {
    enabled: boolean;
  };
  sso?: {
    enabled: boolean | string;
  };
  auth?: {
    singleSessionOnly?: {
      enabled: boolean | string;
    };
  };
  layout?: {
    systemName?: string;
    supportPhone?: string;
    supportEmail?: string;
    website?: string;
    urlLogoLogin?: string | null;
    urlLogoDashboard?: string | null;
    header?: string | null;
    footer?: string | null;
    isFullFooter?: string;
  };
}
