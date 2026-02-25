export interface CustRelnDto {
  id?: number;
  relatedCustomerCode?: string;
  relatedCustomerName?: string;
  address?: string;
  mobileNumber?: string;
  identificationId?: string;
  relationName?: string;
  reciprocalRelationName?: string;
  relationStatusName?: string;
  relationCode?: string;
  reciprocalRelationCode?: string;
  relationStatus?: string;
  modifiedDate?: Date | string;
}

export interface CustRelnDeatailsDto {}
