import { InputParameter } from './input-parameter.model';
import { ParameterConstrain } from './parameter-constrain.model';
import { ReportInfo } from './report-info.model';

export interface ReportDetail {
  reportInfo: ReportInfo; // Thông tin chung
  inputParameter: InputParameter; // Tham số đầu vào
  parameterConstrain: ParameterConstrain; // Điều kiện ràng buộc tham số
}
