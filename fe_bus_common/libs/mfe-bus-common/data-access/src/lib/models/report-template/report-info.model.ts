import { PageableRequest, KeyValue } from '@mfe/service-common';

export interface BaseReportInfo {
  reportCode: string; // Mã báo cáo
  reportCodeName: string; // Tên báo cáo
  reportCodeNameEn?: string; // Tên báo cáo tiếng Anh
  reportGroupCode: string; // Mã nhóm báo cáo
  reportGroupName: string; // Tên nhóm báo cáo
}

// Interface cho thông tin báo cáo đầy đủ
export interface ReportInfo extends BaseReportInfo {
  dataSourceType: string; // Loại dữ liệu đầu vào
  reportType: string; // Loại báo cáo
  isDisplayHomePage: number; // Hiển thị trên trang chủ
  reportUrl: string; // Đường dẫn báo cáo
  reportUrlCheck: string; // Đường dẫn kiểm tra báo cáo
  reportSql: string; // Mô tả

  roundingDigits: string; // Số làm tròn
  decimalPlaces: string; // Dấu ngăn cách
  separator: string; // Chữ số thập phân
  decimalSeparator: string; // Dấu thập phân
  decimalFormat: string; // Định dạng số thập phân
  dataFormatType: string; // Định dạng phần thập phân
  zeroDisplayFormat: string; // Định dạng hiển thị khi dữ liệu là 0
  negativeDisplayFormat: string; // Định dạng hiển thị số âm
  sortNumber: number;
}

// Interface cho tìm kiếm báo cáo
export interface ReportInfoSearch {
  label?: KeyValue[];
  pageable?: PageableRequest;
}

export interface ReportInfoSearch {
  groupCode?: string;
  keyword?: string;
  page?: number;
  size?: number;
  sort?: string;
}
