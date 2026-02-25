export const PATH = {
  SLA_PROCESS: {
    GET_SLA: 'api/sla-process/get',
    SEARCH: 'api/sla-process/find',
    GET_UNIT: 'api/sla-process/get-unit',
    GET_PRIORITY_LEVEL: 'api/sla-process/get-priority-level',
    CREATE_PROCESS: 'api/sla-process/create',
    DOWNLOAD_EXCEL: 'api/sla-process/export-to-excel',
    CREATE: 'api/sla-process/create',
    UPDATE: 'api/sla-process/update',
    DELETE: 'api/sla-process/delete',
    GET_INFO_PROCESS: 'api/sla-process/get-info',
  },

  SLA_TASK: {
    CREATE: 'api/task/create',
    GET_LIST_TASK: 'api/task/get-list',
    GET_INFO_TASK: 'api/task/get-info',
    UPDATE_TASK: 'api/task/update',
    DELETE_TASK: 'api/task/delete',
    GET_SLA_WARNING_PERCENT: 'api/get-sla-warning-percent',
    GET_TASK_DETAIL: 'api/task/get-detail',
    GET_SUM_SLA_DURATION: 'api/task/get-sum-sla-duration',

    GET_SUM_SLA_WARNING_DURATION: 'api/task/get-sum-sla-warning-duration',
    GET_SUM_SLA_WARNING_PERCENT: 'api/task/get-sum-sla-warning-percent',
  },

  PROCESS_TYPE: {
    GET_TYPE: 'api/cfg-process-type',
  },
  ORGANIZATION: {
    GET_ALL: 'api/organization',
  },
  COMMON: {
    GET_COMMON: 'api/common',
    GET_COMMON_BY_TYPE_CODE: 'api/common/type-code',
    GET_BY_COMMON_TYPE_CODE: 'api/common/com/type-code',
    GET_LIST: 'api/common/list-relation',
  },
  TASK: {
    START_PROCESS: 'api/v1/processes/start',
    VARIABLE_PROCESS_INSTANCE: 'api/v1/history/process-instances',
    TASK_INBOX: 'api/v1/tasks',
    TASK_OUTBOX: 'api/v1/history/tasks',
  },
  USER_TASK: {
    SUBMIT_DECISION: 'user-task/submit-decision',
  },
  RULE: {
    CHECK_ACCESS: 'api/rule/check-access',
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
    GET_ALL: 'api/rule/users',
  },

  PROCESS_MONITOR: {
    GET_STATES: 'api/process/get-states',
  },
  PROCESS: {
    STATE: 'api/process/states',
    LIST_PROCESS: 'api/process/list-process',
    FILE: 'api/process/process-file',
    ACTIVITY: 'api/process/activity',
    VARIABLE: 'api/process/variable',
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
  PROCESS_MANAGEMENT: {
    GET_BPMN: 'api/v1/processes/instances',
  },

  BPM: {
    CLAIM_TASK: 'api/bpm/claim-task',
  },

  TRANSACTION: {
    GET_MENU: 'api/transaction-menu',
  },

  TRANSACTION_INBOX: {
    SEARCH: 'api/transaction-inbox',
    DOWNLOAD_EXCEL: 'api/transaction-inbox/export-to-excel-inbox',
  },
  TRANSACTION_OUTBOX: {
    SEARCH: 'api/transaction-outbox',
    DOWNLOAD_EXCEL: 'api/transaction-outbox/export-to-excel-outbox',
  },
  TRANSACTION_INQUIRY: {
    SEARCH: 'api/transaction-inquiry',
    DOWNLOAD_EXCEL: 'api/transaction-inquiry/export-to-excel',
  },
  TXN_CONTENT: {
    SEARCH: 'api/txn-content/search',
    SAVE: 'api/txn-content/save',
    GET_DETAIL: 'api/txn-content',
    DELETE: 'api/txn-content',
    EXPORT_EXCEL: 'api/txn-content/export-excel',
    CHECK_EXISTS: 'api/txn-content/check-exist',
    DELETE_DETAIL: 'api/txn-content/dtl',
    DETAIL_SEARCH: 'api/txn-content/dtl/search',
    EXPORT_EXCEL_DETAIL: 'api/txn-content/dtl/export-excel',
    CHECK_DETAIL_CODE_EXIST: 'api/txn-content/dtl/check-exist',
  },

  BUS_MODULE: {
    GET_ALL: 'api/bus-module',
  },
  DASHBOARD_ACTIVITY: {
    GET_TASK_SUMMARY: 'api/txn-task-inbox/task-summary',
    GET_TASK_OVERDUE: 'api/txn-task-inbox/task-overdue',
    GET_TASK_ASSIGNED: 'api/txn-task-inbox/task-assigned',
    GET_TASK_STATUS: 'api/txn-task-inbox/task-status',
    GET_TASK_PERCENTAGE: 'api/txn-task-inbox/task-percentage',
    GET_TODO_TASK: 'api/txn-task-inbox/task-list',
  },

  RESOURCE_MAPPING: {
    GET_ALL: 'api/resource-mapping',
    GET_CURRENT_BRANCH: 'api/resource-mapping/list-current-branch',
    VALIDATE_TRANSACTION_REPORT: 'api/transaction-report/validate-transaction',
  },

  PARAMETER: {
    GET_BY_CODE: 'api/parameter',
  },
};
