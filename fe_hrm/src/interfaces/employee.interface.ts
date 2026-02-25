export interface EmployeeSearchRequest {
  orgCode: string;
  orgUnitCodes: string[];
  employeeTypeCodes: string[];
  statusCodes: string[];
  keyword: string;
}
export interface Employee {
  employeeCode: string;
  employeeName: string;
  mobileNumber: string;
  identificationId: string;
  positionName: string;
  orgUnitName: string;
  statusCode: string;
  statusName: string;
}
