export interface CustomerGeneralInfoDto {
  txnDate?: Date | string;
  processInstanceCode?: string;
  customerCode?: string;
  customerName?: string;
  customerType?: string;
  orgCode?: string;
  areaCode?: string;
  mobileNumber?: string;
  phoneNumber?: string;
  email?: string;
  taxCode?: string;
  fax?: string;
  economicTypeCode?: string;
  industryCode?: string;
  isInsurance?: number;
}

export interface CustomerIndividualInfoDto {
  genderCode?: string;
  dateOfBirth?: Date | string;
  placeOfBirth?: string;
  ethnicityCode?: string;
  maritalStatus?: string;
  professionTypeCode?: string;
  eduLevelCode?: string;
  eduBackgroundCode?: string;
  identificationType?: string;
  identificationId?: string;
  identificationIdOld?: string;
  issueDate?: Date | string;
  expiryDate?: Date | string;
  issuePlace?: string;
}

export interface CustomerCorporateInfoDto {
  corpShortName?: string;
  businessLicenseNo?: string;
  businessLicenseDate?: Date | string;
  issuedBy?: string;
  establishedDate?: Date | string;
  website?: string;
  legalRepName?: string;
  legalRepTitle?: string;
  legalRepIdNo?: string;
  industryDetail?: string;
}

export interface CustomerAddressDto {
  countryCode?: string;
  provinceCode?: string;
  wardCode?: string;
  address?: string;
  isPrimary?: number;
}

export interface CustomerExtensionInfoDto {
  poorHouseholdBookNo?: string;
  isPoorHousehold?: number;
  segmentType?: string;
  segmentCode?: string;
  segmentRankCode?: string;
  profession?: string;
  jobTitle?: string;
  workTimeValue?: number;
  workTimeUnit?: string;
  contractType?: string;
  workplace?: string;
  workAddress?: string;
  description?: string;
}

export interface CustomerRelationDto {
  relatedCustomerCode?: string;
  relationGroupCode?: string;
  relationCode?: string;
  reciprocalRelationCode?: string;
  relationStatus?: string;
  relatedCustomerName?: string;
  mobileNumber?: string;
  identificationId?: string;
  address?: string;
  relationGroupName?: string;
  relationName?: string;
  reciprocalRelationName?: string;
  relationStatusName?: string;
}

// Main Customer Profile DTO
export interface CustomerProfileDto {
  basicInfo?: CustomerGeneralInfoDto;
  identityInfoPersonal?: CustomerIndividualInfoDto;
  identityInfoCompany?: CustomerCorporateInfoDto;
  addressInfo?: CustomerAddressDto[];
  extendedInfo?: CustomerExtensionInfoDto;
  relations?: CustomerRelationDto[];
}

// Customer Relation Response DTO
export interface CustomerRelationResponseDto {
  id?: number;
  relatedCustomerCode?: string;
  relatedCustomerName?: string;
  mobileNumber?: string;
  identificationId?: string;
  address?: string;
  relationGroupName?: string;
  relationName?: string;
  reciprocalRelationName?: string;
  relationStatus?: string;
}

// Customer Excel Export DTO
export interface CustomerProfileExcelDto {
  id?: number;
  customerCode?: string;
  customerName?: string;
  customerType?: string;
  mobileNumber?: string;
  identificationId?: string;
  address?: string;
}
