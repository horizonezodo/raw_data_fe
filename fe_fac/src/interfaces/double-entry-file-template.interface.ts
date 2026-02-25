export interface DoubleEntryFileTemplate {
  code: string;
  name: string;
}

export const DOUBLE_ENTRY_FILE_TEMPLATES: DoubleEntryFileTemplate[] = [
  { code: '1001001', name: 'Đề nghị thanh toán' },
  { code: '1001002', name: 'Chứng từ' },
  { code: '1001003', name: 'Hóa đơn' },
];
