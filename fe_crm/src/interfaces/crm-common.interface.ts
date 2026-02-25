export interface CtgComCommonDto {
  commonCode: string;
  commonName: string;
  selected?: string;
}

export interface ComInfProvinceDto {
  provinceCode: string;
  provinceName: string;
}

export interface ComInfWardDto {
  wardCode: string;
  wardName: string;
}

export interface ComInfAreaDto {
  areaCode: string;
  areaName: string;
}

export interface ComInfEconomicTypeDto {
  economicTypeCode: string;
  economicTypeName: string;
}

export interface ComInfIndustryDto {
  industryCode: string;
  industryName: string;
}

export interface ComInfOrganizationDto {
  orgCode: string;
  orgName: string;
}

export interface ComCfgTemplate {
  templateCode: string;
  fileName: string;
  description?: string;
  fileData?: Uint8Array;
  filePath?: string;
  fileSize?: number;
}
