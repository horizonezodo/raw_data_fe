import { PageableRequest, KeyValue } from '@mfe/service-common';

// Định nghĩa interface cơ bản cho thông tin tham số đầu vào
export interface BaseInputParameter {
  id: string;
  parameterCode: string; // Mã của tham số
  parameterName: string; // Tên tham số
  parameterType: string; // Loại tham số
  controlType: string; // Loại điều khiển
  resourceSql: string; // Nguồn dữ liệu
}

// Interface cho thông tin tham số đầu vào đầy đủ
export interface InputParameter extends BaseInputParameter {
  isDisplay: boolean; // Hiển thị trong báo cáo
  displayFrame: string; // Khung hiển thị
  sortNumber: number; // Thứ tự sắp xếp
  description?: string;
  parameterNameEn?: string;
}

// Interface cho tìm kiếm tham số đầu vào
export interface InputParameterSearch {
  label?: KeyValue[];
  pageable?: PageableRequest;
}
