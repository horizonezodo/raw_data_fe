export const PATH = {
  TXN_CUSTOMER: {
    CREATE: 'api/txn-customer/create', // Khởi tạo khách hàng
    DETAIL: 'api/txn-customer/get-detail',
    UPDATE: 'api/txn-customer/update',
    CHOICE: 'api/txn-customer/choice-task', // Lựa chọn Hoàn thành hoặc Hủy lệnh
    REGISTER: 'api/txn-customer/register-customer', // Đơn DKKH
  },
  TXN_CUSTOMER_RELN: {
    GET_DATA: 'api/txn-customer-reln/get-all', // Danh sách quan hệ
    CREATE: 'api/txn-customer-reln/create',
    DELETE: 'api/txn-customer-reln/delete',
  },
  INF_CUSTOMER: {
    GET_ALL: 'api/inf-customer/get-all',
  },
  INF_POSITION: {
    GET_ALL: 'api/inf-position',
  },
  ORGANIZATION: {
    GET_ALL: 'api/organization',
  },
  COMMON: {
    GET_COMMON: 'api/common',
    GET_ALL: 'api/common',
    GET_COMMON_BY_TYPE_CODE: 'api/common/type-code',
    GET_LIST: 'api/common/list-relation',
  },
  PROCESS_TYPE: {
    GET_TYPE: 'api/cfg-process-type',
    GET_PROCESS_TYPE_BY_GROUP: 'api/cfg-process-type/get-by-group-code',
  },
  PROCESS_GROUP: {
    GET_GROUP: 'api/cfg-process-group',
  },
  INBOX: {
    GET_ALL: 'api/txn-task-inbox/inbound',
  },
  OUTBOX: {
    GET_ALL: 'api/txn-task-inbox/outbound',
  },
  CRM_INDUSTRY: {
    GET_ALL: 'api/crm-industry',
  },
  CRM_ECONOMIC: {
    GET_ALL: 'api/crm-economic',
  },
  CFG_PROCESS_FILE: {
    GET_ALL: 'api/cfg-process-file/get-list',
  },
  TASK: {
    GET_DETAIL: 'task/get-detail-task',
  },
  RULE: {
    GET_ALL: 'api/rule',
    GET_ONE: 'api/rule',
    CREATE: 'api/rule/create-rule',
    ADD_USER_TO_RULE: 'api/rule/add-user-to-rule',
    UPDATE_USER_FROM_RULE: 'api/rule/update-user-from-rule',
    EXPORT_EXCEL: 'api/rule/export-excel',
    SEARCH: 'api/rule/search-rule',
    UPDATE_PARENT_CODE: 'api/rule/change-parent-code',
    DELETE_RULE: 'api/rule/remove-rule',
    SEARCH_ALL: 'api/rule/search-all',
    GET_USERS_BY_RULE_CODE: 'api/rule',
  },
  USER: {
    GET_ALL: 'api/users',
  },

  OPTION: {
    SEARCH_ALL: 'api/process/get',
    SEARCH: 'api/process/find',
    SEARCH_ADVANCE: 'api/process/search-advance',
    EXCEL: 'api/process/export-to-excel',
    GET_PROCESS_TYPE: 'api/process/get-process-type',
  },
  PROCESS_MONITOR: {
    SEARCH_ALL: 'api/process/get-monitoring',
    SEARCH: 'api/process/find-monitoring',
    SEARCH_ADVANCE: 'api/process/search-advance-monitoring',
    GET_NAME: 'api/process/get-name',
    GET_STATES: 'api/process/get-states',
    GET_STEP_DETAIL: 'api/process/get-step-detail',
    GET_STEPS_HISTORY: 'api/process/get-steps-history',
    SEARCH_STEPS_HISTORY: 'api/process/find-steps-history',
    GET_BPMN: 'api/process/get-bpmn',
    GET_STATUS_TASK: 'api/process/get-status-tasks',
    GET_STEP: 'api/process/get-steps',
    SEARCH_STEP: 'api/process/find-steps',
  },
  DASHBOARD_ACTIVITY: {
    GET_TASK_SUMMARY: 'api/txn-task-inbox/task-summary',
    GET_TASK_OVERDUE: 'api/txn-task-inbox/task-overdue',
    GET_TASK_ASSIGNED: 'api/txn-task-inbox/task-assigned',
    GET_TASK_STATUS: 'api/txn-task-inbox/task-status',
    GET_TASK_PERCENTAGE: 'api/txn-task-inbox/task-percentage',
    GET_TODO_TASK: 'api/txn-task-inbox/task-list',
  },
  PARAMETER: {
    GET_BY_CODE: 'api/parameter',
  },

  PROCESS_MANAGEMENT: {
    GET_BPMN: 'api/v1/processes/instances',
  },

  HISTORY_MANAGEMENT: {
    GET_HISTORIC_PROCESS: 'api/v1/history/process-instances',
    GET_ACTIVITY_INSTANCE: 'api/v1/history/activities',
  },
  TASK_MONITOR: {
    SEARCH: 'api/txn-task-inbox/monitor-tasks',
    SEARCH_ADVANCE: 'api/txn-task-inbox/monitor-tasks/search',
    RESUME_TASK: 'api/v1/tasks',
    SUSPEND_TASK: 'api/v1/tasks',
    ASSIGN_TO_USER: 'api/v1/tasks',
    CANCEL_TASK: 'api/v1/tasks',
    DELETE_TASK: 'api/v1/tasks',
    CHANGE_STATUS_SUSPEND: 'api/txn-task-inbox',
  },

  RESOURCE_MAPPING: {
    GET_CURRENT_BRANCH: 'api/com-cfg-resource-mapping/list-current-branch',
  },

  REPORT: {
    GET_MENU: 'api/report/menu',
    GET_ALL: 'api/report/search-all',
    GET_DETAIL: 'api/report/get',
    CREATE: 'api/report/create',
    UPDATE: 'api/report/update',
    DELETE: 'api/report/delete',
    DELETE_ALL: 'api/report/delete-all',
    EXPORT_EXCEL: 'api/report/export-excel',
    DASHBOARD_REPORT: 'api/report/mining-menu',
    EXPORT: 'api/report/export',
    CHECK_EXIST: 'api/report/check-exist',
  },
  INPUT_PARAMETER: {
    GET_ALL: 'api/report-param/search-all',
    GET_DETAIL: 'api/report-param/get',
    CREATE: 'api/report-param/create',
    UPDATE: 'api/report-param/update',
    DELETE: 'api/report-param/delete',
    GET_SOURCE: 'api/report-param/get-source',
    GET_TARGET_NAME: 'api/report-param/get-all-target-name',
    GET_RESOURCE_NAME: 'api/report-param/get-all-resource-name',
    CHECK_EXIST: 'api/report-param/check-exist',
  },
  PARAMETER_CONSTRAIN: {
    GET_ALL: 'api/report-param-cond/search-all',
    GET_DETAIL: 'api/report-param-cond/get',
    CREATE: 'api/report-param-cond/create',
    UPDATE: 'api/report-param-cond/update',
    DELETE: 'api/report-param-cond/delete',
  },
  REPORT_GROUP: {
    GET_ALL: 'api/report-group/get',
    SEARCH: 'api/report-group/find-list',
    EXPORT_EXCEL: 'api/report-group/export-to-excel',
    CREATE: 'api/report-group/create',
    UPDATE: 'api/report-group/update',
    GET_DETAIL: 'api/report-group/get-info',
    DELETE: 'api/report-group/delete',
    GET_FULL: 'api/report-group/get-all',
    CHECK_EXIST: 'api/report-group/check-exist',
  },
  REPORT_TEMPLATE_BASE: {
    SEARCH: 'api/com-cfg-report-param-base/search',
    GET_ALL: 'api/com-cfg-report-param-base/get-all',
    GET_DETAIL: 'api/com-cfg-report-param-base',
    CREATE: 'api/com-cfg-report-param-base',
    UPDATE: 'api/com-cfg-report-param-base/update',
    DELETE: 'api/com-cfg-report-param-base/delete',
    EXPORT_EXCEL: 'api/com-cfg-report-param-base/export-excel',
    CHECK_CODE_EXIST: 'api/com-cfg-report-param-base/check-exist',
  },
  REPORT_EXTRACTION: {
    GET_REPORT_GROUP: 'api/report/mining-menu',
    GET_PARAMETER_BINDING: 'api/report-param/get-mining-param-by-report',
    CORE: 'api/report/export-file',
  },
};
