export interface FacInfAccDto {
  id: number;
  accNo: string;
  accName: string;
  bal: number;
  accNature: string;
  accStatus: string;
}

export interface FacInfAccCommon {
  commonValue: string;
  commonName: string;
}

export interface FacInfAccSearchDto{
  page: number;
  size: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

export interface GenerateAccNoDto {
  orgCode: string;
  domainCode?: string | null;
  accScope: string;
  currencyCode: string;
}

export interface FacInfAccRequest {
  orgCode: string;
  accType: string;
  domainCode?: string | null;
  accScope: string;
  currencyCode: string;
  objectTypeCode: string;
  accStatus: string;
  accName: string;
  openDate: string;
  accPurposeCode: string;
  accClassCode: string;
  isPrimaryAccount?: number;
  bal: number;
  accNature?: string;
  accNo?: string;
}

export interface FacInfAccDetailDto {
  orgCode: string;
  currencyCode: string;
  customerCode?: string;

  objectTypeCode: string;
  objectCode: string;

  accType: string;
  accClassCode: string;
  accPurposeCode: string;
  domainCode: string;
  accScope: string;

  accNo: string;
  accName: string;

  openDate: Date | string;
  closeDate?: Date | string;

  accNature: string;
  accStatus: string;
  isPrimaryAccount: number;

  bal: number;
  balAvailable: number;
  balActual: number;

  intAcrPeriodAmt: number;
  intAcrAmt: number;
  intAcrYprevAmt: number;
  intAcrDate?: Date | string;
}

export interface FacInfAccDtoRes {
  id: number;
  accNo: string;
  accName: string;
  bal: number;
  accNature: string;
  accStatus: string;
  balAvailable: number;
  balActual: number;
}
