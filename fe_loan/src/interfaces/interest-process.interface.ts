import { ProcessFileDto } from "@epas/core";
import { UserTaskDTO } from "./user-task.interface";

export interface LnmCfgIntRateDTO {
  id?: number;

  orgCode?: string;

  interestRateCode?: string;

  interestRateName?: string;

  commonName?: string;

  currencyCode?: string;

  statusName?: string;

}

export interface InterestHistoryDTO {
  __groupId: string;
  effectiveDate?: Date | string;
  decisionDate?: Date | string;
  decisionNo?: string;
  historyDetails?: InterestHistoryDetailDTO[];
  expanded?: boolean;
  checked?: boolean;
}

export interface InterestHistoryDraft {
  rateName: string | null;
  applyName: string | null;
  groups: InterestHistoryDTO[];
  baseGroups?: InterestHistoryDTO[];
}

export interface BaseRateDTO {
  baseRateCode?: string;
  baseRateName?: string;
}

export interface InterestDetailDto {
  profile?: InterestProfileDTO;
  files?: ProcessFileDto[];

}

export interface TaskAuditDto {
  id?: number;
  fieldName?: string;
  oldValue?: string;
  newValue?: string;
  action?: string;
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


export interface InterestHistoryDetailDTO {
  __rowId: string;
  id?: number | null;
  amtFrom?: number;
  amtTo?: number;
  interestRate?: number;
  interestRateMin?: number;
  interestRateMax?: number;
  floorInterestRate?: number;
  capInterestRate?: number;
  resetFreq?: string;
  baseRateCode?: string;
  spread?: number;
}


export interface InterestRegisterRequestDTO {
  userTask?: UserTaskDTO | null;
  profile?: InterestProfileDTO;
  deletedFileIds?: string[];
}

export interface InterestProfileDTO {
  id? :number;
  orgCode?: string;
  currencyCode?: string;
  processInstanceCode?: string;
  interestRateCode?: string;
  interestRateName?: string;
  interestRateType?: string;
  applyType?: string;
  history?: InterestHistoryDTO[];
  isActive?: boolean | number;
}

export interface InterestFileTemplate {
  code: string;
  name: string;
}

export const INTEREST_FILE_TEMPLATES: InterestFileTemplate[] = [
  { code: '1001001', name: 'Văn bản pháp lý' },
  { code: '1001002', name: 'Giấy tờ khác' },
];


export interface AuditVariablesDto {
  key?: string;
  fieldCode?: string;
  fieldName?: string;
  label?: string;
  oldValue?: string;
  newValue?: string;
}


export interface InterestRequestDTO {
  userTask?: UserTaskDTO | null;
  profile?: InterestProfileDTO;
  deletedFileIds?: string[];
  audits?: AuditVariablesDto[];
}

export interface InterestInfoDto {
  profile?: InterestProfileDTO;
  files?: ProcessFileDto[];
}
