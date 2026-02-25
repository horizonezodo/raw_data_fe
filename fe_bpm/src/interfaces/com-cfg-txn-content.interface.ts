export interface TxnContentSearch {
  keyword: string;
  moduleCodes: string[] | undefined;
  pageNumber: number;
  pageSize: number;
  sortBy: string;
  sortDirection: string;
}

export interface ComCfgTxnContentDtlDto {
  id: number;
  orgCode: string;
  contentCode: string;
  contentDtlCode: string;
  contentValueType: string;
  contentValueTypeName: string;
  contentValue: string;
  formatMask?: string;
  sortNumber: number;
  length?: number;
}

export interface CtgCfgProcessType {
  processTypeCode: string;
  processTypeName: string;
}

export interface ComCfgTxnContentDtlSaveDto {
  id?: number;
  contentDtlCode: string;
  contentValueType: string;
  contentValueTypeName: string;
  contentValue: string;
  formatMask?: string;
  length?: number;
  sortNumber: number;
}

export interface ComCfgTxnContentSaveDto {
  id?: number;

  contentCode: string;
  contentName: string;
  orgCode: string;
  moduleCode: string;
  length: number;
  contentText?: string;
  sortNumber: number;

  /** Danh sách chi tiết */
  details: ComCfgTxnContentDtlSaveDto[];
}

export interface ComCfgTxnContentDto {
  id: number;
  orgCode: string;
  contentCode: string;
  contentText: string;
  contentName: string;
  moduleName: string;
  moduleCode: string;
  length: number;
  details: ComCfgTxnContentDtlDto[];
}
