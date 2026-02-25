export type TransactionInboxTaskStatus = 'ok' | 'near' | 'over';

export interface TransactionDto {
  processInstanceCode?: string;
  createDate?: string | Date;
  taskDefineName?: string;
  txnContent?: string;
  acceptedDate?: string | Date;
  slaMaxDuration?: number;
  slaTaskDeadline?: string | Date;
  prevActionBy?: string;
  acceptedBy?: string;
  taskUpdateTime?: string | Date;
  slaResult?: string;
  slaWarningType?: string;
  slaWarningDuration?: number;
  slaWarningPercent?: number;
  slaStatus?: string;
  userId?: string;
  userName?: string;
  formKey?: string;
  taskId?: string;
  formAction?: string;
  pathComplete?: string;
}

export type TransactionOutboxTaskStatus = 'ok' | 'over';
export type TransactionInquiryTaskStatus = 'ok' | 'over' | 'near';
export type TransactionInquiryOperationalStatus = 'COMPLETE' | 'ACTIVE' | 'CANCEL';

export interface GetTnxParams extends TransactionDto {
  pageIndex: number;
  pageSize: number;
  keyword?: string;
}

export interface ProcessType {
  processTypeCode: string;
  processTypeName: string;
}

export interface MenuBusModule {
  moduleCode: string;
  moduleName: string;
  processTypes: ProcessType[];
}

export interface TransactionFilter {
  orgCode?: string;
  fromDate?: string | Date;
  toDate?: string | Date;
  processTypeCodes?: string[];
  userId?: string;
  userName?: string;
  isAccounting?: number;
  slaResult?: string;
  businessStatus?: string;
  slaStatus?: string;
}

export interface TransactionOutBoxFilter extends TransactionFilter {}
