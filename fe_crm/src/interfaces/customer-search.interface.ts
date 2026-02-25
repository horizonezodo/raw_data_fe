export interface CustomerSearchRequestDto {
  keyword?: string;
  orgCode?: string;
  customerCode?: string;
  customerName?: string;
  mobileNumber?: string;
  identityNumber?: string;
  areaCodes?: string[];
  customerTypes?: string[];
}

export interface CustomerSearchResultDTO {
  id?: number;
  customerCode?: string;
  customerName?: string;
  customerType?: string;
  mobileNumber?: string;
  identificationId?: string;
  address?: string;
}

export interface CustomerRelationDetailDTO {
  customerCode?: string;
  customerName?: string;
  mobileNumber?: string;
  identificationId?: string;
  address?: string;
}
