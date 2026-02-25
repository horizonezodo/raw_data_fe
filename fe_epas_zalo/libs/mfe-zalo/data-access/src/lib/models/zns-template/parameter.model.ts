import { PageableRequest } from '@mfe/service-common';

export interface Parameter {
  maCtaoGtriTso: string;
  tenCtaoGtriTso: string;
  cthucCtaoGtriTso: string;
  loaiGiaTri: string;
  mdichSdung: string;
}
export interface ParameterSearch {
  maCtaoGtriTso: string;
  tenCtaoGtriTso: string;
  label?: string[];
  pageable?: PageableRequest;
}
export interface SelectBoxResponse{
  label: string;
  value: string;
}
export interface ParameterStatistics {
  total: number;
}
