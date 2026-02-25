export const PATH = {
  MENU: {
    GET_ALL: 'api/menu',
    CREATE: 'api/menu',
    UPDATE: 'api/menu',
    DELETE: 'api/menu',
    SAVE_DRAG_DROP: 'api/menu/save-drag-drop-menu',
  },
  MAP_MENU: {
    GET_ALL: 'api/map-menu',
    GRANT_MENU_USER: 'api/map-menu/grant-user',
    GRANT_MENU_GROUP: 'api/map-menu/grant-group',
    GET_ALL_BY_USER_CHECKED: 'api/map-menu/is-checked-user',
    GET_ALL_BY_GROUP_CHECKED: 'api/map-menu/is-checked-group',
  },
  REMOTE_URL: {
    GET_ALL_MFE: 'api/remotes/module',
  },
  AUTH: {
    LOGIN: 'api/auth/login',
    REFRESH_TOKEN: 'api/auth/refresh-token',
    EXCHANGE_CODE: 'api/auth/exchange-code',
    GET_SSO_URL: 'api/auth/get-kc-login-url',
  },
  TENANT: {
    EXIST: 'api/tenant/exist',
  },
  BRANCH: {
    GET: 'api/branch/list-branch',
    UPDATE: 'api/branch/update-branch',
  },
  SETTING: {
    GET: 'api/setting',
    UPDATE: 'api/setting',
    SECURITY_CONFIG: 'api/keycloak/security-config',
    DASHBOARD_LIST: 'api/setting/dashboard-list',
    DELETE: 'api/setting',
  },
  CAPTCHA: {
    IMAGE: 'api/captcha/image',
    VERIFY: 'api/captcha/verify',
  },
  APP_CONFIG: {
    GET: 'api/setting/app-config',
  },
}
