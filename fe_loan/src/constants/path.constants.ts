export const PATH = {
  ORGANIZATION: {
    GET_ALL: 'api/organization',
  },
  COMMON: {
    GET_COMMON: 'api/common',
    GET_COMMON_BY_TYPE_CODE: 'api/common/type-code',
    GET_LIST: 'api/common/list-relation',
  },
  LOAN: {
    GET_ALL: 'api/lnm-inf-loan',
    DOWNLOAD_EXCEL: 'api/lnm-inf-loan/export',
  },
  CTG_CFG_SCORING_INDC: {
    GET_ALL: 'api/ctg-cfg-scoring-indc',
    EXPORT_EXCEL: 'api/ctg-cfg-scoring-indc/export-excel',
    ADD: 'api/ctg-cfg-scoring-indc/save',
    UPDATE: 'api/ctg-cfg-scoring-indc/update',
    DELETE: 'api/ctg-cfg-scoring-indc/delete',
    GET_ONE: 'api/ctg-cfg-scoring-indc',
    PAGE: 'api/ctg-cfg-scoring-indc/page',
    CHECK_CODE: 'api/ctg-cfg-scoring-indc/check'

  },
  CTG_CFG_SCORING_BENCHMARK: {
    GET_ALL: 'api/ctg-cfg-scoring-benchmark',
    EXPORT_EXCEL: 'api/ctg-cfg-scoring-benchmark/export-excel',
    ADD: 'api/ctg-cfg-scoring-benchmark/create',
    UPDATE: 'api/ctg-cfg-scoring-benchmark/update',
    DELETE: 'api/ctg-cfg-scoring-benchmark/delete',
    GET_ONE: 'api/ctg-cfg-scoring-benchmark',
    CHECK_BENCHMARK_CODE: 'api/ctg-cfg-scoring-benchmark/check-benchmarkcode',
  },
  CTG_CFG_SCORING_TYPE: {
    GET_ALL: 'api/ctg-cfg-scoring-type',
    PAGE: 'api/ctg-cfg-scoring-type/all',
    GET_ALL_2: 'api/ctg-cfg-scoring-type/get-all',
    SEARCH: 'api/ctg-cfg-scoring-type/search-all',
    CREATE: 'api/ctg-cfg-scoring-type',
    UPDATE: 'api/ctg-cfg-scoring-type',
    DELETE: 'api/ctg-cfg-scoring-type',
    GET_DETAIL: 'api/ctg-cfg-scoring-type/get-detail',
    EXPORT_EXCEL: 'api/ctg-cfg-scoring-type/export-to-excel',
    UPLOAD_FILE: 'api/ctg-cfg-scoring-type/upload-file',
    DOWNLOAD_FILE: 'api/ctg-cfg-scoring-type/download-file',
    DELETE_FILE: 'api/ctg-cfg-scoring-type/delete-file',
    CHECK_EXIST: 'api/ctg-cfg-scoring-type/check-exist'
  },
  CTG_CFG_SCORING_INDC_GROUP: {
    GET_ALL: 'api/ctg-cfg-scoring-indc-group',
    SEARCH: 'api/ctg-cfg-scoring-indc-group/search-all',
    CREATE: 'api/ctg-cfg-scoring-indc-group',
    UPDATE: 'api/ctg-cfg-scoring-indc-group',
    DELETE: 'api/ctg-cfg-scoring-indc-group',
    EXPORT_EXCEL: 'api/ctg-cfg-scoring-indc-group/export-to-excel',
    GET_DETAIL: 'api/ctg-cfg-scoring-indc-group/get-detail',
    CHECK_EXIST: 'api/ctg-cfg-scoring-indc-group/check-exist',
  },
  CTG_CFG_SCORING_INDC_MAPP: {
    SAVE: 'api/ctg-cfg-scoring-indc-mapp',
    DELETE: 'api/ctg-cfg-scoring-indc-mapp/delete-by-group-code',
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
  CTG_CFG_INTEREST_RATE: {
    SEARCH: 'api/interest-rate',
    CREATE: 'api/interest-rate',
    UPDATE: 'api/interest-rate',
    DELETE: 'api/interest-rate',
    EXPORT_EXCEL: 'api/interest-rate/export-to-excel',
    GET_DETAIL: 'api/interest-rate/get-detail',
    CHECK_EXIST: 'api/interest-rate/check-exist'

  },

  CTG_CFG_INTEREST_RATE_DTL: {
    CREATE: 'api/interest-rate-dtl',
    UPDATE: 'api/interest-rate-dtl',
    DELETE: 'api/interest-rate-dtl',
    DELETE_BY_ID: 'api/interest-rate-dtl/delete-by-id',
    GET_DETAIL: 'api/interest-rate-dtl/get-detail',
    GET_ALL: 'api/interest-rate-dtl/get-all'
  },
  CTG_CFG_BUS_MODULE: {
    GET_ALL: 'api/bus-module/get-all',
  },
  CTG_INF_CURRENCY_TYPE: {
    GET_ALL: 'api/currency-type/get-all',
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
  INTEREST_PROCESS: {
    // Interest Info
    LIST: 'api/interest-info/search',
    DELETE: 'api/interest-info',
    CREATE: 'api/interest-info',
    UPDATE: 'api/interest-info',
    GET_ONE: 'api/interest-info',
    INTEREST_RATE: 'api/interest-info/interest-rate',
    EXPORT_EXCEL: 'api/interest-info/export-excel',
    LIST_CODE: 'api/interest-info/list-interest-rate-code',
  },

  PRODUCT_INFO: {
    LIST: 'api/product-info/search',
    DELETE: 'api/product-info',
    CREATE: 'api/product-info',
    UPDATE: 'api/product-info',
    GET_ONE: 'api/product-info',
    LIST_CODE: 'api/product-info/list-product-code',
    LIST_CLASSIFICATION: 'api/product-info/get-acc-class',
    LIST_ACCOUNT_STRUCTURE: 'api/product-info/list-acc-structure',
    EXPORT_EXCEL: 'api/product-info/export-excel',
    EXPORT_DETAIL: 'api/product-info/export-excel/detail',
  },
  BASE_RATE: {
    GET_ALL: 'api/base-rate',
  },
  USER_TASK: {
    SUBMIT_DECISION: 'api/user-task/submit-decision',
  },
  CAPITAL: {
    PAGE: 'api/capital/search',
    GET_ONE: 'api/capital',
    CREATE: 'api/capital',
    UPDATE: 'api/capital',
    DELETE: 'api/capital',
    EXPORT_EXCEL: 'api/capital/export-excel',
    GET_ALL_CODE: 'api/capital/all-code'
  },

  // =========================== DEFINE CÁC API CHUNG CỦA TẤT CẢ CÁC QUY TRÌNH ==================================
  PROCESS: {
    DOWNLOAD: 'api/bpm-client/file/download',
    START_PROCESS: 'api/bpm-client/process/start',
    SAVE_DRAFT: 'api/bpm-client/task/save-draft',
    GET_DETAIL: 'api/bpm-client/task',
    SUBMIT_TASK: 'api/bpm-client/task/submit',
    PROCESS_FILES: 'api/bpm-client/process-files',
  }
};
