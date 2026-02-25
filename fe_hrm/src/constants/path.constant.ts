export const PATH = {
  ORGANIZATION: {
    GET_ALL: 'api/organization',
  },
  HRM_INF_TITLE: {
    SEARCH: 'api/title/search',
    DETAIL: 'api/title',
    CREATE: 'api/title',
    UPDATE: 'api/title',
    DELETE: 'api/title/by-code',
    GET_ALL: 'api/title',
    EXPORT_EXCEL: 'api/title/export',
    CHECK_EXIST: 'api/title/check-exist',
  },
  HRM_INF_POSITION: {
    SEARCH: 'api/position/search',
    LIST: 'api/position',
    DETAIL: 'api/position',
    CREATE: 'api/position',
    UPDATE: 'api/position',
    DELETE: 'api/position',
    EXPORT_EXCEL: 'api/position/export',
    CHECK_EXIST: 'api/position/check-exist',
  },
  ORG_UNIT: {
    GET_ALL: 'api/org-unit/search',
    CREATE: 'api/org-unit',
    UPDATE: 'api/org-unit',
    DELETE: 'api/org-unit',
    DETAIL: 'api/org-unit',
    EXPORT_EXCEL: 'api/org-unit/export-excel',
    GET_OPTIONS: 'api/org-unit/options',
  },
  COMMON: {
    GET: 'api/common/type-code',
    GET_LIST: 'api/common/list-relation',
  },
  EMPLOYEE: {
    SEARCH: 'api/employee/search',
    EXPORT_EXCEL: 'api/employee/export',
  },
  EMPLOYEE_TABS: {
    DOWNLOAD: '',
  },
  WORKING_STATUS: {
    GET_OPTIONS: 'api/cfg-status/options',
  },
};
