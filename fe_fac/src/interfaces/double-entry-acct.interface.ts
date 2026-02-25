
import { FacTxnAcctEntryDtl } from "./fac-txn-acct-entry-dtl.interface";
import { FacTxnAcctEntry } from "./fac-txn-acct-entry.interface";
import { FacTxnAcct } from "./fac-txn-acct.interface";
import { UserTask } from "./user-task.interface";

export interface DoubleEntryAcct{
  task?:UserTask
  facTxnAcctDTO?:FacTxnAcct;
  facTxnAcctEntryDto?:FacTxnAcctEntry;
  facTxnAcctEntryDtlDtos?:FacTxnAcctEntryDtl[];
  taskInfoDto?:TaskInfoDto;

}

export interface TaskInfoDto {
  processInstanceCode?: string;

  taskComments?: TaskCommentDto[];
  taskInboxes?: TaskInboxDto[];
  taskAudits?: TaskAuditDto[];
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
