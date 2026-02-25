export interface AccountProcess {
  orgCode: string;
  moduleCode?: string;
  moduleName?: string;
  processTypeCode: string;
  processTypeName?: string;
  acctProcessCode?: string;
  isActive?: number;
  isApplyAll?: boolean;
  modifiedBy?: string;
}

export interface AccountEntry {
  id?: string;
  entryTypeCode?: string;
  entryName?: string;
  description?: string;
  entrySeqNo?: number;
  entryCode?: string;
  ledgerType?: string;
  entryDir?: string;
  entryTypeName?: string;
}

export interface AccountEntrySearch {
  keyword?: string,
  orgCode?: string,
  filters?: AcctEntryTreeFilter[];
}

export interface AcctEntryTreeFilter {
  moduleCode: string;
  listProcessTypeCode: string[];
}

export interface AccountEntryDtl {
  id?: string;
  entryType?: string;
  accSideType?: string;
  accClassCode?: string;
  accClassName?: string;
  amtType?: string;
  amtParamCode?: string;
  entrySeqNo?: number;
  description?: string;
  entryCode?: string;
}

export interface AcctEntrySearchDetail {
  acctProcessCode?: string;
  orgCode?: string;
}
