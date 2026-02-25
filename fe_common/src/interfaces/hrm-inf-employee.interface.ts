export interface HrmInfEmployee {
  id?: string;
  recordStatus?: string;
  isActive?: number;
  employeeCode: string;
  employeeName?: string;
  userId?: string;
  orgCode?: string;
  currentAddress?: string;
  permanentAddress?: string;
  email: string;
  dateOfBirth?: Date;
  genderCode?: string;
  identificationId?: string;
  issueDate?: Date;
  issuePlace?: string;
  expiryDate?: Date;
  mobileNumber?: string;
  positionCode?: string;
  positionName?: string;
  titleCode?: string;
  titleName?: string;
  maritalStatus?: string;
  workingStatus?: string;
  employeeTypeCode?: string;
  customerCode?: string;
}
