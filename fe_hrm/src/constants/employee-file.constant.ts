export interface EmployeeFileTemplate {
  code: string;
  name: string;
}

export const EMPLOYEE_FILE_TEMPLATES_REGISTER: EmployeeFileTemplate[] = [
  { code: 'AT.CRM.0001', name: 'Hồ sơ đăng ký khách hàng' },
  { code: 'MN.CRM.0001', name: 'Căn cước công dân' },
  { code: 'MN.LNM.0002', name: 'Tài sản thế chấp' },
  { code: 'MN.CRM.0004', name: 'Giấy tờ khác' },
];

export const EMPLOYEE_FILE_TEMPLATES_ADJUST: EmployeeFileTemplate[] = [
  { code: 'AT.CRM.0001', name: 'Hồ sơ đăng ký khách hàng' },
  { code: 'AT.CRM.0002', name: 'Hồ sơ đăng ký khách hàng điều chỉnh' },
  { code: 'MN.CRM.0001', name: 'Căn cước công dân' },
  { code: 'MN.LNM.0002', name: 'Tài sản thế chấp' },
  { code: 'MN.CRM.0004', name: 'Giấy tờ khác' },
];
