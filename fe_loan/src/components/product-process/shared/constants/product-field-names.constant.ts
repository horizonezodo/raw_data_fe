export const PRODUCT_FIELD_NAMES = {
  lnmProductCode: 'Mã sản phẩm',
  lnmProductName: 'Tên sản phẩm',
  lnmProductTypeCode: 'Loại sản phẩm',
  currencyCode: 'Loại tiền tệ',
  orgCode: 'Chi nhánh',
  isActive: 'Trạng thái',
  applyAllOrg: 'Áp dụng tất cả',
  loanTermTypeCode: 'Loại kỳ hạn',
  loanTermFrom: 'Kỳ hạn từ',
  loanTermTo: 'Kỳ hạn đến',
  interestRateCode: 'Mã lãi suất',
  interestRateName: 'Tên lãi suất',
  accClassCode: 'Mã lớp tài khoản',
  accClassName: 'Tên lớp tài khoản',
  accStructureCode: 'Mã cơ cấu tài khoản',
  accStructureName: 'Tên cơ cấu tài khoản',
  effectiveDate: 'Ngày áp dụng',
  expiryDate: 'Ngày hết hiệu lực',
  description: 'Mô tả',
};

// Display-only fields that shouldn't be tracked for audits
// (they are auto-filled from dialogs, not user-edited)
export const PRODUCT_DISPLAY_ONLY_FIELDS = [
  'interestRateName',
  'accClassName',
  'accStructureName',
];

