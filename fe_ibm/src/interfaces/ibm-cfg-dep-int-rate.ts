export interface IbmCfgDepIntRateDTO {
  interestRateCode: string;
  orgCode: string;
  interestRateName: string;
  interestRateType: string;
  currencyCode: string;
  isActive: number;
  description?: string | null;
  isAllOrg: boolean;
  ibmCfgDepIntRateDtls: IbmCfgDepIntRateDtlDtTO[];
}

export interface IbmCfgDepIntRateDtlDtTO {
  id?: number | null;
  effectiveDate: string;
  interestRate?: number | null;
  interestRateMin?: number | null;
  interestRateMax?: number | null;
}

export interface IbmCfgDepIntRateSearch {
  id: number;
  interestRateCode: string;
  interestRateName: string;
  interestRateType: string;
  interestRateTypeName: string;
  currencyCode: string;
  isActive: number;
  orgCode: string;
}

export interface IbmCfgDepIntRateRow extends IbmCfgDepIntRateSearch {
  statusName: string;
}

export interface StatusOption {
  value: number;
  label: string;
}
