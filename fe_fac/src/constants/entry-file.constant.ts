export interface EntryFileTemplate {
  code: string;
  name: string;
}

// Default file templates for customer registration flows
export const ENTRY_FILE_TEMPLATES: EntryFileTemplate[] = [
  { code: '1001001', name: 'Đề nghị thanh toán' },
  { code: '1001002', name: 'Chứng từ' },
  { code: '1001003', name: 'Hóa đơn' },
];
