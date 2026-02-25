import { Action } from '@epas/core';

export type EmployeeMode = 'view' | 'create' | 'edit' | 'register' | 'approve-register';

// Tab thông tin chung
export interface GeneralInfo {
  employeeCode: string;
  employeeType: string;
  orgCode: string;
  employeeName: string;
  dateOfBirth: string;
  genderCode: string;
  mobileNumber: string;
  email: string;
  maritalStatus: string;
  currentAddress: string;
  permanentAddress: string;
  identificationId: string;
  issueDate: string;
  expiryDate: string;
  issuePlace: string;
  joinDate: string;
  confirmDate: string;
}
export interface PositionHistoryInfo {
  orgCode: string;
  orgName: string;
  orgUnitCode: string;
  orgUnitName: string;
  positionCode: string;
  positionName: string;
  validFrom: string;
  validTo: string;
}
export interface EducationInfo {
  eduLevelCode: string;
  eduTypeCode: string;
  fromYear: string;
  toYear: string;
  schoolName: string;
  facultyName: string;
  majorName: string;
  isGraduated: boolean;
  majorDesc: string;
  graduationYear: string;
  certIssueDate: string;
  classificationCode: string;
}
export interface EducationInfoModalData {
  action: Action;
  data: EducationInfo;
}
export interface GeneralInfoTab {
  generalInfo: GeneralInfo;
  positionHistoryInfo: PositionHistoryInfo[];
  educationInfo: EducationInfo[];
}
export interface GeneralInfoTabState {
  data: GeneralInfoTab;
  isFormValid: boolean;
  hasPositionHistoryRow: boolean;
  hasEducationRow: boolean;
}

// Tab thông tin gia đình
export interface FamilyInfo {
  fullName: string;
  dateOfBirth: string;
  genderCode: string;
  address: string;
  relationCode: string;
  identificationId: string;
  mobileNumber: string;
  email: string;
  issueDate: string;
  expiryDate: string;
  issuePlace: string;
  workPlace: string;
  jobTitle: string;
  workAddress: string;
  isDie: boolean;
  isDependent: boolean;
  effectiveDate: string;
  endDate: string;
}
export interface FamilyInfoModalData {
  action: Action;
  data: FamilyInfo;
}
export interface FamilyInfoTab {
  familyInfo: FamilyInfo[];
}

// Tab thông tin ủy quyền
export interface EmployeeInfo {
  employeeCode: string;
  employeeName: string;
  mobileNumber: string;
  identificationId: string;
  positionCode?: string;
  positionName: string;
  orgUnitCode?: string;
  orgUnitName: string;
}
export interface AuthorizedInfo extends EmployeeInfo {
  authFromEmployeeCode: string;
  authFromPositionCode: string;
  authFromPositionName: string;
  authDecisionNo: string;
  validFrom: string;
  validTo: string;
  authContent: string;
}
export interface AuthorizedEmployeeModalData {
  action: Action;
  data: AuthorizedInfo;
  employees?: EmployeeInfo[];
}
export interface AuthorizedInfoTab {
  authorizedInfo: AuthorizedInfo[];
}

// Tab hồ sơ đính kèm

// Tab lưu vế tác vụ
export interface PositionLog {
  taskDefineName: string;
  taskStatus: string;
  taskComments: string;
  modifiedBy: string;
  userName: string;
  positionName: string;
  modifiedDate: string;
}
export interface EducationLog {
  taskDefineName: string;
  businessStatus: string;
  taskStartTime: string;
  acceptedDate: string;
  taskUpdateTime: string;
  acceptedBy: string;
  employeeName: string;
}
export interface CommentLog {
  taskDefineName: string;
  taskStatus: string;
  taskComments: string;
  modifiedBy: string;
  userName: string;
  positionName: string;
  modifiedDate: string;
}
export interface TaskLog {
  taskDefineName: string;
  businessStatus: string;
  taskStartTime: string;
  acceptedDate: string;
  taskUpdateTime: string;
  acceptedBy: string;
  employeeName: string;
}

// Tab lịch sử giao dịch
export interface TransactionHistory {
  txnDate: string;
  createdBy: string;
  processTYpeName: string;
  txnContent: string;
}
