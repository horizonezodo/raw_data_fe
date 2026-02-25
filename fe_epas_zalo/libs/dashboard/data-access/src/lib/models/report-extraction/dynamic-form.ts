// dynamic-form.ts
import { FormGroup } from '@angular/forms';

export interface ReportParamCond {
  id: number;
  reportCode: string;
  sourceParamCode: string;
  sourceParamName: string;
  sourceParamValue: any;
  sourceParamValueName: string | null;
  targetParamCode: string;
  targetParamName: string;
  commonName: string | null;
  conditionType: ConditionType;
  expression: string | null;
  sortNumber: number;
  description: string | null;
}

export type ConditionType =
  | '>'
  | '<'
  | '>='
  | '<='
  | '='
  | '!='
  | 'Enable'
  | 'Disable'
  | 'Multiple'
  | 'Not Multiple'
  | 'Where';

export type ControlType =
  | 'TEXTBOX'
  | 'DATE'
  | 'MONTH'
  | 'DATE_END_AUTO'
  | 'COMBOBOX'
  | 'MULTI_COMBO'
  | 'CHECKBOX'
  | 'RADIOGROUP';

export interface ReportParamConfig {
  id: number;
  reportCode: string;
  parameterCode: string;
  parameterName: string;
  parameterNameEn: string;
  parameterType: string;
  controlType: ControlType;
  resourceSql: string | null;
  isDisplay: number;
  sortNumber: number;
  displayFrame: 'CM048.001' | 'CM048.002' | string;
  reportParamConds: ReportParamCond[];
}

export interface DynControlMeta {
  code: string;
  label: string;
  controlType: ControlType;
  resourceSql: string | null;
  row: number;
  col: 0 | 1;
  bindings?: ReportParamCond[];
  options?: Array<{ value: any; label: string }>;
  isEnabled?: boolean;
  isMultiple?: boolean;
}

export interface DynFormFrame {
  formGroup: FormGroup;
  meta: DynControlMeta[];
  getValues: () => Record<string, any>;
}

export interface FrameForms {
  extractCond: DynFormFrame;
  detailScope: DynFormFrame;
}
