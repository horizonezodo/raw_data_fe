export const PATH = {
  MENU: {
    GET_ALL: 'api/menus',
    CREATE: 'api/menus',
    UPDATE: 'api/menus',
    DELETE: 'api/menus',
  },

  ADDRESS: {
    GET_ALL: 'address',
  },

  EMPLOYEE: {
    GET_ALL: 'employees',
    CREATE: 'employees',
    UPDATE: 'employees',
    DELETE: 'employees',
  },

  REMOTE_MODULE: {
    GET_ALL: 'remotes',
    CREATE: 'remotes',
    UPDATE: 'remotes',
    DELETE: 'remotes',
  },

  COUNTRIES: {
    GET_ALL: 'api/countries/search',
    GET_ONE: 'api/countries',
    CREATE: 'api/countries',
    UPDATE: 'api/countries',
    DELETE: 'api/countries',
    DOWNLOAD_EXCEL: 'api/countries/export-excel',
    LIST_COUNTRY_CODE: 'api/countries/list-country-code',
    SEARCH_ALL: 'api/countries/search-all',
  },

  PROVINCES: {
    GET_ALL: 'api/provinces/search',
    GET_ONE: 'api/provinces',
    CREATE: 'api/provinces',
    UPDATE: 'api/provinces',
    DELETE: 'api/provinces',
    DOWNLOAD_EXCEL: 'api/provinces/export-excel',
    LIST_PROVINCE_CODE: 'api/provinces/list-province-code',
    SEARCH_ALL: 'api/provinces/search-all',
  },

  PROVINCE: {
    GET_ALL: 'api/province/get-list',
    SEARCH: 'api/province/search-list',
    DOWNLOAD_EXCEL: 'api/province/export-to-excel',
    GET_DETAIL: 'api/province/detail',
    CREATE: 'api/province/create',
    UPDATE: 'api/province/update',
    DELETE: 'api/province/delete',
    GET: 'api/province/get-all',
    CHECK_EXIST:'api/province/check-exist'
  },

  WARD: {
    GET_ALL: 'api/ward/get-list',
    SEARCH: 'api/ward/search-list',
    DOWNLOAD_EXCEL: 'api/ward/export-to-excel',
    GET_DETAIL: 'api/ward/detail',
    CREATE: 'api/ward/create',
    UPDATE: 'api/ward/update',
    DELETE: 'api/ward/delete',
     CHECK_EXIST:'api/ward/check-exist'
  },

  DISTRICTS: {
    GET_ALL: 'api/districts/search',
    GET_ONE: 'api/districts',
    CREATE: 'api/districts',
    UPDATE: 'api/districts',
    DELETE: 'api/districts',
    DOWNLOAD_EXCEL: 'api/districts/export-excel',
    LIST_DISTRICT_CODE: 'api/districts/list-district-code',
    SEARCH_ALL: 'api/districts/search-all',
  },

  WARDS: {
    GET_ALL: 'api/wards/search',
    GET_ONE: 'api/wards',
    CREATE: 'api/wards',
    UPDATE: 'api/wards',
    DELETE: 'api/wards/export-excel',
    DOWNLOAD_EXCEL: 'api/wards',
    SEARCH_ALL: 'api/wards/search-all',
    FIND_ALL: 'api/ctg-com-ward',
  },

  INSTITUTIONS: {
    GET_ALL: 'api/institutions/search',
    GET_ONE: 'api/institutions',
    CREATE: 'api/institutions',
    UPDATE: 'api/institutions',
    DELETE: 'api/institutions',
    DOWNLOAD_EXCEL: 'api/institutions/export-excel',
    SEARCH_ALL: 'api/institutions/search-all',
  },

  TASK: {
    GET_ALL: 'api/orders/list-task-assignee',
    HISTORY_TASK: 'api/orders/history-list-task',
    START_PROCESS: 'api/orders/start-process',
  },

  BPMN: {
    UPLOAD_FILE: 'api/camunda/deploy-processes',
    GET_ALL: 'api/camunda/process-definition',
    GET_FILE_BPMN: 'api/camunda/file-bpmn-xml',
    DELETE_FILE_BPMN: 'api/camunda/file-bpmn-xml',
    GET_PROCESS_DEFINITION: 'api/camunda/process-definition',
    GET_ACTIVITY_INSTANCE: 'api/orders/activity-instance',
  },

  ORDER: {
    INPUT_ORDER: 'api/orders/enter-order-info',
    INPUT_PAYMENT: 'api/orders/payment',
  },

  USERS: {
    GET_ALL: 'api/users',
    GET_ONE: 'api/users',
    CREATE: 'api/users',
    UPDATE: 'api/users',
    DELETE: 'api/users',
    LIST_ROLE_BY_USER: 'api/users/roles',
    LIST_GROUP_BY_USER: 'api/users/groups',
    ASSIGN_ROLES: 'api/users/assign',
    UN_ASSIGN_ROLES: 'api/users/un-assign',
    JOIN_GROUP: 'api/users/join-group',
    LEAVE_GROUP: 'api/users/leave-group',
  },

  ROLE: {
    GET_ALL: 'api/roles',
    GET_ONE: 'api/roles',
    CREATE: 'api/roles',
    UPDATE: 'api/roles',
    DELETE: 'api/roles',
    LIST_USER_BY_ROLE: 'api/roles/list-user-by-role',
  },

  GROUP: {
    GET_ALL: 'api/groups',
    GET_ONE: 'api/groups',
    CREATE: 'api/groups',
    UPDATE: 'api/groups',
    DELETE: 'api/groups',
    LIST_USER_BY_GROUP: 'api/groups/list-user-by-group',
    ADD_MEMBERS_TO_GROUP: 'api/groups/add-members-to-group',
    LEAVE_MEMBERS_TO_GROUP: 'api/groups/leave-members-to-group',
    ADD_ROLES_TO_GROUP: 'api/groups/add-roles-to-group',
    REMOVE_ROLES_TO_GROUP: 'api/groups/remove-roles-to-group',
    LIST_ROLES_BY_GROUP: 'api/groups/list-roles-by-group',
  },

  MENU_MAPPING: {
    GET_ALL: 'api/menu-mapping',
    GRANT_MENU_USER: 'api/menu-mapping/grant-user',
    GRANT_MENU_GROUP: 'api/menu-mapping/grant-group',
    GET_ALL_BY_USER_CHECKED: 'api/menu-mapping/is-checked-user',
    GET_ALL_BY_GROUP_CHECKED: 'api/menu-mapping/is-checked-group',
  },
  REMOTE_URL: {
    GET_ALL: 'api/remotes/url',
    GET_ALL_MODULE: 'api/remotes/module',
    CREATE: 'api/remotes',
    UPDATE: 'api/remotes',
    DELETE: 'api/remotes',
  },
  AUTH: {
    LOGIN: 'api/auth/login',
    REFRESH_TOKEN: 'api/auth/refresh-token',
    USER_PROFILE: 'api/auth/info-user',
  },
  ORGANIZATION: {
    GET_ALL: 'api/organization',
  },
  AREA: {
    SEARCH: 'api/com-area/search',
    CREATE: 'api/com-area',
    UPDATE: 'api/com-area',
    DELETE: 'api/com-area',
    GET_DETAIL: 'api/com-area',
    EXPORT_EXCEL: 'api/com-area/export-excel',
    CHECK_EXIST: 'api/com-area/check-exist',
  },
  AREA_TYPE: {
    GET_ALL: 'api/area-type',
  },
  COMMON: {
    GET_ALL_BY_TYPE_CODE: 'api/common',
  },

  AREA_TYPE_: {
    GET_ALL: 'api/area-type/get-all',
    SEARCH: 'api/area-type/find',
    EXPORT_EXCEL: 'api/area-type/exportToExcel',
    CREATE: 'api/area-type/create',
    UPDATE: 'api/area-type/update',
    DELETE: 'api/area-type/delete',
    GET_DETAIL: 'api/area-type/get-detail',
    GET_DISTINCT: 'api/area-type/get-distinct-area-type',
  },

  HRM_INF_TITLE: {
    SEARCH: 'api/title',
    DETAIL: 'api/title',
    CREATE: 'api/title/create',
    UPDATE: 'api/title/update',
    DELETE: 'api/title/delete',
    EXPORT_EXCEL: 'api/title/export',
    CHECK_EXIST: 'api/title/check-exist',
  },
  HRM_INF_POSITION: {
    SEARCH: 'api/position',
    LIST: 'api/position',
    DETAIL: 'api/position',
    CREATE: 'api/position/create',
    UPDATE: 'api/position/update',
    DELETE: 'api/position/delete',
    EXPORT_EXCEL: 'api/position/export',
    CHECK_EXIST: 'api/position/check-exist',
  },
  CTG_INF_CREDIT_INST: {
    SEARCH: 'api/credit',
    DETAIL: 'api/credit',
    CREATE: 'api/credit/create',
    UPDATE: 'api/credit/update',
    DELETE: 'api/credit/delete',
    EXPORT_EXCEL: 'api/credit/export',
    CHECK_EXIST: 'api/credit/check-exist',
  },
  CTG_CFG_COLLATERAL_TYPE: {
    SEARCH: 'api/ctg-cfg-collateral-type',
    CREATE: 'api/ctg-cfg-collateral-type',
    UPDATE: 'api/ctg-cfg-collateral-type',
    GET_DETAIL: 'api/ctg-cfg-collateral-type',
    DELETE: 'api/ctg-cfg-collateral-type',
    EXPORT_EXCEL: 'api/ctg-cfg-collateral-type/export-excel',
    CHECK_EXIST: 'api/ctg-cfg-collateral-type/check-exist',
  },
  CTG_CFG_LOAN_PURPOSE: {
    SEARCH: 'api/ctg-cfg-loan-purpose',
    CREATE: 'api/ctg-cfg-loan-purpose',
    UPDATE: 'api/ctg-cfg-loan-purpose',
    GET_DETAIL: 'api/ctg-cfg-loan-purpose',
    DELETE: 'api/ctg-cfg-loan-purpose',
    EXPORT_EXCEL: 'api/ctg-cfg-loan-purpose/export-excel',
    CHECK_EXIST: 'api/ctg-cfg-loan-purpose/check-exist',
  },
  CTG_INF_ECONOMIC_TYPE: {
    SEARCH: 'api/ctg-inf-economic-type',
    CREATE: 'api/ctg-inf-economic-type',
    UPDATE: 'api/ctg-inf-economic-type',
    GET_DETAIL: 'api/ctg-inf-economic-type',
    DELETE: 'api/ctg-inf-economic-type',
    EXPORT_EXCEL: 'api/ctg-inf-economic-type/export-excel',
    CHECK_EXIST: 'api/ctg-inf-economic-type/check-exist',
  },
  CTG_INF_INDUSTRY: {
    SEARCH: 'api/ctg-inf-industry',
    CREATE: 'api/ctg-inf-industry',
    UPDATE: 'api/ctg-inf-industry',
    GET_DETAIL: 'api/ctg-inf-industry',
    DELETE: 'api/ctg-inf-industry',
    EXPORT_EXCEL: 'api/ctg-inf-industry/export-excel',
    CHECK_EXIST: 'api/ctg-inf-industry/check-exist',
  },
  CTG_CFG_SCORING_INDC_GROUP: {
    SEARCH: 'api/scoring-indc-group',
    CREATE: 'api/scoring-indc-group',
    UPDATE: 'api/scoring-indc-group',
    DELETE: 'api/scoring-indc-group',
    EXPORT_EXCEL: 'api/scoring-indc-group/export-to-excel',
    GET_DETAIL: 'api/scoring-indc-group/get-detail',
    CHECK_EXIST: 'api/scoring-indc-group/check-exist',
  },
  CTG_CFG_SCORING_TYPE: {
    GET_ALL: 'api/scoring-type/get-all',
    SEARCH:'api/scoring-type',
    CREATE:'api/scoring-type',
    UPDATE:'api/scoring-type',
    DELETE:'api/scoring-type',
    GET_DETAIL:'api/scoring-type/get-detail',
    EXPORT_EXCEL:'api/scoring-type/export-to-excel',
    UPLOAD_FILE:'api/scoring-type/upload-file',
    DOWNLOAD_FILE:'api/scoring-type/download-file',
    DELETE_FILE:'api/scoring-type/delete-file',
    CHECK_EXIST:'api/scoring-type/check-exist'
  },

  CTG_CFG_INTEREST_RATE: {
    SEARCH: 'api/interest-rate',
    CREATE: 'api/interest-rate',
    UPDATE: 'api/interest-rate',
    DELETE: 'api/interest-rate',
    EXPORT_EXCEL: 'api/interest-rate/export-to-excel',
    GET_DETAIL: 'api/interest-rate/get-detail',
    CHECK_EXIST:'api/interest-rate/check-exist'
  
  },

  CTG_CFG_INTEREST_RATE_DTL: {
    CREATE: 'api/interest-rate-dtl',
    UPDATE: 'api/interest-rate-dtl',
    DELETE: 'api/interest-rate-dtl',
    DELETE_BY_ID:'api/interest-rate-dtl/delete-by-id',
    GET_DETAIL: 'api/interest-rate-dtl/get-detail',
    GET_ALL:'api/interest-rate-dtl/get-all'
  },
  CTG_CFG_BUS_MODULE: {
    GET_ALL: 'api/bus-module/get-all',
  },
  CTG_INF_CURRENCY_TYPE: {
    GET_ALL: 'api/currency-type/get-all',
  },
};
