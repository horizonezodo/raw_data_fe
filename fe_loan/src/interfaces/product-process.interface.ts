import { ComCfgProcessFileDto, ProcessFileDto } from "@epas/core";
import { UserTaskDTO } from "./user-task.interface";
import { AuditVariablesDto } from '@/interfaces/interest-process.interface';

export interface LnmCfgProductDTO {
  id?: number;
  orgCode?: string;
  lnmProductCode?: string;
  lnmProductName?: string;
  commonName?: string;
  interestRateName?: string;
  currencyCode?: string;
  status?: string;
}

export interface ProductHistoryDTO {
  effectiveDate?: Date | string;
  decisionDate?: Date | string;
  decisionNo?: string;
  historyDetails?: ProductHistoryDetailDTO[];
  expanded?: boolean;
  checked?: boolean;
}

export interface ProductHistoryDraft {
  productTypeName: string | null;
  applyName: string | null;
  groups: ProductHistoryDTO[];
}

export interface ProductDetailDto {
  taskInfo?: TaskInfoDto;
  profile?: ProductProfileDTO;
  files?: ProcessFileDto[];
}

export interface TaskInfoDto {
  processInstanceCode?: string;
  taskFiles?: ProcessFileDto[];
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
  action?: string;
}

export interface ProductHistoryDetailDTO {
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

export default interface ProductRegisterRequestDTO {
  userTask?: UserTaskDTO | null;
  profile: ProductProfileDTO;
  deletedFileIds?: string[];
  audits?: AuditVariablesDto[];
}

export interface ProductProfileDTO {
  orgCode?: string;
  currencyCode?: string;
  processInstanceCode?: string;
  lnmProductCode?: string;
  lnmProductName?: string;
  lnmProductTypeCode?: string;
  loanTermTypeCode?: string;
  interestRateCode? : string;
  accClassCode?: string;
  accStructureCode?: string;
  loanTermFrom?: number;
  loanTermTo?: number;
  effectiveDate?: Date | string;
  expiryDate?: Date | string;
  description?: string;
  productDetails?: LnmTxnProductDtlDTO[];
}

export interface LnmTxnProductDtlDTO {
  id?: number;
  effectiveDate?: Date | string;
  principalGraceDay?: number;
  interestGraceDay?: number;
  maturityDateRule?: string;
  interestPaymentMethod?: string;
  isAccruedCalc?: number;
  interestCalcMethod?: string;
  interestBaseCode?: string;
  isInterestDiffMgmt?: number;
  interestDateMethod?: string;
  interestStartMethod?: string;
  overdueCheckCond?: string;
  overdueInterestType?: string;
  overdueInterestValue?: number;
  penaltyInterestType?: string;
  penaltyInterestValue?: number;
}

export interface ProductFileTemplate {
  code: string;
  name: string;
}

export const PRODUCT_FILE_TEMPLATES: ProductFileTemplate[] = [
  { code: '1001001', name: 'Văn bản pháp lý' },
  { code: '1001002', name: 'Giấy tờ khác' },
];

/** Lib 1.1.1: processFilesTemplate for lib-task-process-file (ComCfgProcessFileDto[]) */
export const PRODUCT_PROCESS_FILES_TEMPLATE: ComCfgProcessFileDto[] =
  PRODUCT_FILE_TEMPLATES.map((t) => ({
    processFileCode: t.code,
    processFileName: t.name,
    fileTypeCode: '002',
  }));
