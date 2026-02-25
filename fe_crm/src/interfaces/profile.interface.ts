import { PageableRequest } from "@epas/core";

export interface Profile {
  customerCode: string;
  customerName: string;
  genderCode: string;
  customerRank: string;
  dateOfBirth: string;
  currentAddress: string;
  mobileNumber: string;
  identificationId: string;
  issueDate: string;
  issuePlace: string;
  expiryDate: string;
  areaCode: string;
  areaName: string;
  orgCode: string;
  customerType: string;
  sothanhvien?: string;
}

export class ProfileSearch {
  identificationId?: string;
  customerName?: string;
  customerCode?: string;
  mobileNumber?: string;
  orgCode?: string;
  areaCode?: string;
  areaCodes?: string[];
  customerTypes?: string[];
  globalKeyword?: string;
  label?: string[];
  pageableDto?: PageableRequest;
  pageable?: PageableRequest;
}

export interface ListAreas { }

export interface CustomerType { }

export interface CustomerSearchRequestDto {
  keyword?: string;
  orgCode?: string;
  customerCode?: string;
  customerName?: string;
  mobileNumber?: string;
  identityNumber?: string; // Lưu ý: Trong Form là identificationId, map sang đây là identityNumber
  areaCodes?: string[];
  customerTypes?: string[];
}
