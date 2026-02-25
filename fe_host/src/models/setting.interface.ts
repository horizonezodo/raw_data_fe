export interface Setting {
  settingCode: string;
  settingValue: string;
  referenceCode?: string;
}

export interface SettingLayout {
  systemName?: string;
  supportEmail?: string;
  supportPhone?: string;
  website?: string;
  urlLogoLogin?: string;
  urlLogoDashboard?: string;
  header?: string;
  footer?: string;
  isFullFooter?: boolean | string;
}

export interface SecurityConfig {
  requireLowerCase?: boolean;
  requireUpperCase?: boolean;
  requireDigit?: boolean;
  requireSpecialChar?: boolean;
  minLength?: number;
  passwordExpireDays?: number;
  passwordBlacklist?: string;
  lockOnFailure?: boolean;
  maxFailedAttempts?: number;
  sessionTimeoutSeconds?: number;
}

export interface ItemReportHomeDashboard {
  id: number;
  reportCode: string;
  reportGroupCode: string;
  reportCodeName: string;
  reportGroupName: string;
  dataSourceType: string;
  templateCode: string | null;
  reportSource: string;
  sortNumber: number;
  groupSortNumber: number;
  active: boolean;
}
