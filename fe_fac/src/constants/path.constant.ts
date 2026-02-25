export const PATH = {
  BPM_CLIENT: {
    PROCESS_FILES: 'api/bpm-client/process-files',

    START_PROCESS:'api/bpm-client/process/start',

    SUBMIT_TASK:'api/bpm-client/task/submit'
  },
  ORG: {
    GET_ALL: 'api/org',
  },
  COMMON: {
    GET_ALL: 'api/common',
    GET_COMMON_NAME: 'api/common/get-field',
    GET_LIST: 'api/common/get-list',
  },
  COA_VERSION: {
    GET_ALL: 'api/coa-version',
    GET_ALL_WITH_COMMON: 'api/coa-version/with-common',
  },
  COA_ACC: {
    GET_ALL: 'api/coa-acc',
    CREATE: 'api/coa-acc',
    UPDATE: 'api/coa-acc',
    DELETE: 'api/coa-acc',
    DETAIL: 'api/coa-acc',
    SEARCH: 'api/coa-acc/search',
    EXPORT_EXCEL: 'api/coa-acc/export-excel',
    GET_ALL_BY_IS_INTERNAL: 'api/coa-acc/get-by-is-internal',
    GET_BY_PARENT_CODE: 'api/coa-acc/get-by-parent-code',
  },

  CTG_CFG_ACC_CLASS: {
    SEARCH_ALL: 'api/class/search',
    DOWNLOAD_EXCEL: 'api/class/export-to-excel',
    CREATE: 'api/class',
    UPDATE: 'api/class',
    DELETE: 'api/class',
    GET_DETAIL: 'api/class',
    CHECK_EXIST: 'api/class/check-exists',
    GET_BY_ACC_SIDE_TYPE: 'api/class/get-by-acc-side-type',
    GET_LIST: 'api/class',
  },

  CTG_CFG_ACCT_COMMON: {
    GET_BY_TYPE_CODE: 'api/common',
  },

  FAC_CFG_ACC_COA_MAP: {
    SEARCH_ALL: 'api/acc-coa-map/search-all',
    CREATE: 'api/acc-coa-map',
    UPDATE: 'api/acc-coa-map',
    DELETE: 'api/acc-coa-map',
    GET_BY_ORG_AND_ACC_CLASS_CODE: 'api/acc-coa-map/get-by-org-and-acc-class-code',
  },

  ACCT_ENTRY: {
    GET_ALL: 'api/acct-process',
    CREATE: 'api/acct-process/add-all',
    UPDATE: 'api/acct-process/update-process',
    DELETE: 'api/acct-process/delete-list',
    DETAIL: 'api/acct-entry',
    SEARCH: 'api/acct-process/search',
    EXPORT_EXCEL: 'api/acct-process/export-excel',
    LIST_DETAIL: 'api/acct-entry/list-detail',
    LIST_ENTRY_DETAIL: 'api/acct-entry-dtl/get-list-detail',
    CREATE_DETAIL: 'api/acct-entry-dtl/add-list-detail',
    LIST_ENTRY_TYPE_CODE: 'api/acct-entry/list-entry-type-code',
    ACC_CLASS_CODE: 'api/acct-entry-dtl/get-acc-class-code',
    CHECK_EXIST: 'api/acct-process/exist-process',
  },

  ORGANIZATION: {
    GET_ALL: 'api/org',
  },

  PROCESS_TYPE: {
    GET_ALL: 'api/process-type',
  },

  BUS_MODULE: {
    GET_ALL: 'api/bus-module/get-all',
    GET_BY_PROCESS_TYPE_CODE: 'api/bus-module/get-by-process-type-code',
    GET_FILTER_TREE: 'api/bus-module/get-tree-data',
  },

  FAC_INF_ACC: {
    SEARCH: 'api/fac-inf-acc/search',
    GENERATE_ACC_NO: 'api/fac-inf-acc/generate-account-no',
    CREATE: 'api/fac-inf-acc/add',
    UPDATE: 'api/fac-inf-acc/update',
    DETAIL: 'api/fac-inf-acc',
    DELETE: 'api/fac-inf-acc/delete',
    EXPORT_EXCEL: 'api/fac-inf-acc/export-excel',
    GET_ACC_NO: 'api/fac-inf-acc/get-acc-no',
    GET_ALL_BY_ACC_NO: 'api/fac-inf-acc/get-all-by-acc-no',
    GET_BY_ORG_CODE: 'api/fac-inf-acc/get-by-org-code',
    GET_BY_ACC_NO: 'api/fac-inf-acc/get-all-by-acc-no',
    GET_ACC_CLASSES: 'api/fac-inf-acc/get-acc-classes',
    GET_ACCOUNTS: 'api/fac-inf-acc/accounts',
  },

  FAC_CFG_MAP_VALUE: {
    GET_MAP_VALUE: 'api/cfg-map-value/domain',
  },

  CURRENCY_TYPE: {
    GET_ALL: 'api/currency-type/get-all',
  },

  COM_INF_CURRENCY_TYPE: {
    GET_ALL: 'api/currency-type',
  },

  FAC_CFG_ACC_PURPOSE: {
    GET_ALL: 'api/acc-purpose/search',
  },

  FAC_INF_ACC_BAL: {
    GET_HISTORY: 'api/fac-inf-acc-bal/balance-history',
  },

  DOUBLE_ENTRY_ACCT: {
    GET_DETAIL: 'api/double-entry-acct/approval-detail',

    USER_TASK: 'api/user-task/submit-decision',
    EDIT: 'api/double-entry-acct',
    DOWNLOAD: 'api/double-entry-acct/download',
  },

  CRM_INF_CUST: {
    GET_ALL: 'api/crm',
  },
  HRM_INF_EMPLOYEE: {
    GET_ALL: 'api/hrm',
  },
  ENTRY_PROCESS: {
    START_PROCESS: 'api/entry-process/start-process',
    GET_APPROVAL_DETAIL: 'api/entry-process/approval-detail',
    DOWNLOAD: 'api/entry-process/download',
    EDIT_PROCESS: 'api/entry-process/edit-process',
    SUBMIT_APPROVE_TASK: 'api/entry-process/submit-approve-task',
    SUBMIT_EDIT_TASK: 'api/entry-process/submit-edit-task',
    GET_EDIT_DETAIL: 'api/entry-process/edit-detail',
  },
  USER_TASK: {
    SUBMIT_DECISION: 'api/user-task/submit-decision',
  },
  CRM: {
    GET: 'api/crm',
  },
  HRM: {
    GET: 'api/hrm',
  },
  SHEET_PROCESS: {
    START_PROCESS: 'api/process-sheet-import-export/start-process',
    GET_DETAIL: 'api/process-sheet-import-export/approve-detail',
    SUBMIT_EDIT: 'api/process-sheet-import-export/submit-edit-task',
    SUBMIT_APPROVE: 'api/process-sheet-import-export/submit-approve-task',
    DOWNLOAD_FILE: 'api/process-sheet-import-export/download',
  },
  FAC_CFG_ACC_STRUCTURE: {
    GET_STRUCRE: 'api/acc-structure/structure-code',
  },
  COM_CFG_PROCESS_FILE: {
    GET_ALL: 'api/process-file/get-by-process-type-code',
  },

};
