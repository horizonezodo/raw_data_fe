export interface TtinMoRongModel {
  // Thông tin mở rộng
  isInsurance?: number;
  isPoorHousehold?: number;
  poorHouseholdBook?: string;
  isEmployee?: number;
  isArticle127?: number;
  positionCode?: string;

  // Thông tin khác
  customerSegment?: string;
  customerRank?: string;
  loyaltyCardNumber?: string;
  profession?: string;
  jobTitle?: string;
  workDurationYears?: number;
  workDurationMonths?: number;
  workplace?: string;
  workAddress?: string;
  contractType?: string;
  economicTypeCode?: string;
  industryCode?: string;

  // Thông tin nhận tiền vay
  beneficiaryName?: string;
  beneficiaryAccount?: string;
  beneficiaryBank?: string;

  // Thông tin cán bộ quản lí (chưa có trường cụ thể)
}
