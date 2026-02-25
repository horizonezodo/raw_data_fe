export interface UserTaskDTO {
  processInstanceId?: string;
  taskId?: string;
  businessKey?: string;
  approvalAction?: string;
  taskComment?: string;
}

export interface SingleEntryAcctProcessDTO {
  transactionInfo?: TransactionInfoDTO;
}

export interface TransactionInfoDTO {
  acctEntryForm?: TxnAcctEntryDTOForm;
  acctForm?: TxnAcctDTOForm;
}

export interface BusTaskDecisionDTO {
  task: UserTaskDTO;
  customerName?: string;
  processInstanceCode?: string;
}

export interface SingleEntryAcctResDTO {
  transactionInfo?: TransactionInfoDTO;
  accountingInfo?: AccountingInfoDTO[];
}

export interface AccountingInfoDTO {
  idDtl?: string;
  accClassCode?: string;
  entryType?: string;
  accNo?: string;
  orgCode?: string;
  lineForeignAmt?: number;
  accCoaCode?: string;
  txnDate?: string;
  lineBaseAmt?: number;
}

export interface CommonTransactionInfoDTO {
  orgCode?: string;
  txnDate?: string;
  processInstanceCode?: string;
}

export interface TxnAcctEntryDTOForm {
  common?: CommonTransactionInfoDTO;
  voucherTypeCode?: string;
  entryTypeCode?: string;
  entryForeignAmt?: string;
}

export interface TxnAcctDTOForm {
  common?: CommonTransactionInfoDTO;
  txnContent?: string;
  orgCode?: string;
  txnTime?: string;
  objectTypeCode?: string;
  objectTxnCode?: string;
  objectTxnName?: string;
  identificationId?: string;
  issueDate?: string;
  issuePlace?: string;
  address?: string;
}

export interface TaskInfoDto {
  processInstanceCode?: string;
  taskFiles?: TaskFileDto[];
  taskComments?: TaskCommentDto[];
  taskInboxes?: TaskInboxDto[];
  taskAudits?: TaskAuditDto[];
}

export interface TaskFileDto {
  fileCode?: string;
  fileName?: string;
  sortNumber?: number;
  files?: FileDetailDto[];
}

export interface FileDetailDto {
  fileCode?: string;
  fileName?: string;
  filePath?: string;
  fileSize?: number;
  fileType?: string;
}

export interface TaskCommentDto {
  id?: number;
  taskName?: string;
  status?: string;
  content?: string;
  createdByCode?: string;
  createdByName?: string;
  createdByPosition?: string;
  createdTime?: Date | string;
}

export interface TaskInboxDto {
  id?: number;
  taskName?: string;
  status?: string;
  taskStartTime?: Date | string;
  acceptedDate?: Date | string;
  completeTime?: Date | string;
  executorCode?: string;
  executorName?: string;
}

export interface TaskAuditDto {
  id?: number;
  fieldName?: string;
  oldValue?: string;
  newValue?: string;
}
