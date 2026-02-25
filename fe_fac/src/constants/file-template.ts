export interface FileTemplate {
  code: string;
  name: string;
}

export const CUSTOMER_FILE_TEMPLATES: FileTemplate[] = [
  { code: '1001001', name: 'Đề nghị thanh toán' },
  { code: '1001002', name: 'Chứng từ' },
  { code: '1001003', name: 'Hoá đơn' },
];
