export interface TtinChungModel {
  id?: number;
  processTypeCode?: string;
  customerCode?: string;
  customerType?: string;
  customerName?: string;
  orgCode?: string;
  orgName?: string;
  areaCode?: string;
  permanentAddress?: string;
  currentAddress?: string;
  mobileNumber?: string;
  phoneNumber?: string;
  email?: string;
  taxCode?: string;
  fax?: string;
  bankAccount?: string;
  bankName?: string;

  genderCode?: string;
  dateOfBirth?: string;
  placeOfBirth?: string;
  identificationType?: string;
  identificationId?: string;
  issueDate?: string;
  expiryDate?: string;
  issuePlace?: string;
  identificationIdOld?: string;
  ethnicity?: string;
  maritalStatus?: string;
  professionType?: string;
  educationLevel?: string;
  educationBackground?: string;
  householdNumber?: string;
  householdIssueDate?: string;
  householdIssuePlace?: string;
}
