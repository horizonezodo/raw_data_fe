import { PageableRequest, KeyValue } from '@mfe/service-common';

// Định nghĩa interface cơ bản cho thông tin tham số
export interface BaseParameterConstrain {
  id: string;
  sourceParamCode: string; // Mã tham số nguồn
  sourceParamName: string; // Tên tham số nguồn
  sourceParamValue: string; // mã Giá trị tham số nguồn
  sourceParamValueName: string; // Giá trị tham số nguồn
  targetParamCode: string; // Mã tham số đích
  targetParamName: string; // Tên tham số đích
  conditionTypeValue: string; // Giá trị mã loại điều kiện
}

// Interface cho thông tin ràng buộc tham số đầy đủ
export interface ParameterConstrain extends BaseParameterConstrain {
  expression?: string;
  sortNumber?: number; // Thứ tự sắp xếp
  description: string; // Mô tả
}

// Interface cho tìm kiếm ràng buộc tham số
export interface ParameterConstrainSearch {
  label?: KeyValue[];
  pageable?: PageableRequest;
}
