export const SETTING_CODE = {
  LAYOUT: {
    SYSTEM_NAME: 'Layout_SystemName',
    PHONE: 'Layout_Phone',
    MAIL: 'Layout_Mail',
    WEBSITE: 'Layout_Website',
    IMAGE_LOGIN: 'Layout_ImageLogin',
    IMAGE_LEFT: 'Layout_ImageLeft',
    LOGIN_SSO: 'Layout_Login_SSO',
    SESSION: 'Session',
    HEADER: 'Layout_Header',
    FOOTER: 'Layout_Footer',
    IS_FULL_FOOTER: 'Layout_IsFullFooter',
  },

  CAPTCHA: {
    LENGTH: 'Captcha_Length',
    DATA_TYPE: 'Captcha_DataType',
    CASE_SENSITIVE: 'Captcha_CaseSensitive',
    IS_APPLY: 'Captcha_IsApply',
  },

  USER_PASSWORD: {
    REQUIRE_LETTER: 'UserPassword_RequireLetter',
    REQUIRE_LOWER: 'UserPassword_RequireLower',
    REQUIRE_SPECIAL: 'UserPassword_RequireSpecial',
    REQUIRE_UPPER: 'UserPassword_RequireUpper',
    MIN_LENGTH: 'UserPassword_MinLength',
    EXPIRE_DAYS: 'UserPassword_ExpireDays',
    BLACK_LIST: 'UserPassword_BlackList',
  },

  USER: {
    LOCK_ANABLED: 'User_LockEnabled',
  },

  LOGIN: {
    MAX_FAIL_ATTEMPT: 'Login_MaxFailAttempt',
  },

  USER_SESSONION: {
    TIME_OUT: 'UserSession_TimeOut',
  },

  FAVORITE: {
    NUMBER_FOR_USER: 'Favorite_NumberForUser',
    NUMBER_ON_MENU: 'Favorite_NumberOnMenu',
  },

  EPAS_HOME: 'EPAS_HOME',
};

/**
 * Map setting code từ API app-config sang key lưu trong localStorage
 * Sử dụng dot notation để phân cấp rõ ràng
 */
export const APP_CONFIG_MAP: Record<string, string> = {
  // Layout settings
  [SETTING_CODE.LAYOUT.SYSTEM_NAME]: 'layout.systemName',
  [SETTING_CODE.LAYOUT.PHONE]: 'layout.supportPhone',
  [SETTING_CODE.LAYOUT.MAIL]: 'layout.supportEmail',
  [SETTING_CODE.LAYOUT.WEBSITE]: 'layout.website',
  [SETTING_CODE.LAYOUT.IMAGE_LOGIN]: 'layout.urlLogoLogin',
  [SETTING_CODE.LAYOUT.IMAGE_LEFT]: 'layout.urlLogoDashboard',
  [SETTING_CODE.LAYOUT.HEADER]: 'layout.header',
  [SETTING_CODE.LAYOUT.FOOTER]: 'layout.footer',
  [SETTING_CODE.LAYOUT.IS_FULL_FOOTER]: 'layout.isFullFooter',

  // Auth & SSO settings (tách ra khỏi layout)
  [SETTING_CODE.LAYOUT.LOGIN_SSO]: 'sso.enabled',
  [SETTING_CODE.LAYOUT.SESSION]: 'auth.singleSessionOnly.enabled',
};

/**
 * @deprecated Sử dụng APP_CONFIG_MAP thay thế
 * Giữ lại để backward compatibility với code cũ
 */
export const LAYOUT_SETTING_MAP = APP_CONFIG_MAP;

export const CAPTCHA_SETTING_MAP: Record<string, string> = {
  [SETTING_CODE.CAPTCHA.LENGTH]: 'length',
  [SETTING_CODE.CAPTCHA.DATA_TYPE]: 'dataType',
  [SETTING_CODE.CAPTCHA.CASE_SENSITIVE]: 'caseSensitive',
  [SETTING_CODE.CAPTCHA.IS_APPLY]: 'isApply',
};

export const SECURITY_SETTING_MAP = {
  [SETTING_CODE.USER_PASSWORD.REQUIRE_LETTER]: 'requireLetter',
  [SETTING_CODE.USER_PASSWORD.REQUIRE_LOWER]: 'requireLower',
  [SETTING_CODE.USER_PASSWORD.REQUIRE_SPECIAL]: 'requireSpecial',
  [SETTING_CODE.USER_PASSWORD.REQUIRE_UPPER]: 'requireUpper',
  [SETTING_CODE.USER_PASSWORD.MIN_LENGTH]: 'minLength',
  [SETTING_CODE.USER_PASSWORD.EXPIRE_DAYS]: 'expireDays',
  [SETTING_CODE.USER_PASSWORD.BLACK_LIST]: 'blacklist',
  [SETTING_CODE.USER.LOCK_ANABLED]: 'lockEnabled',
  [SETTING_CODE.LOGIN.MAX_FAIL_ATTEMPT]: 'maxFailAttempt',
  [SETTING_CODE.USER_SESSONION.TIME_OUT]: 'sessionTimeout',
};

export const FAVORITE_SETTING_MAP: Record<string, string> = {
  [SETTING_CODE.FAVORITE.NUMBER_FOR_USER]: 'numberForUser',
  [SETTING_CODE.FAVORITE.NUMBER_ON_MENU]: 'numberOnMenu',
};
