import { ValidatorFn } from "@angular/forms";
import { Observable } from "rxjs";

export interface ColumnsTbIpConfig {
  key: string;
  label: string;
  type?:
    | "text"
    | "number"
    | "date"
    | "checkbox"
    | "date-time-string"
    | "currency"
    | "select"
    | "time";
  maxWidth?: string;
  width?: string;
  tooltip?: boolean;
  editable?: boolean;
  isFormatDateTime?: boolean;
  options?: {
    value: any;
    label: string;
  }[];
  defaultValue?: any;
  validate?: {
    required?: boolean;
    validators?: ValidatorFn[];
    message?: {
      required?: string;
      minLength?: string;
      maxLength?: string;
      pattern?: string;
      custom?: string;
    };
  };
  enableWhen?: { field: string; equals?: any; notEquals?: any };
  disableWhen?: { field: string; equals?: any; notEquals?: any };
  requiredWhen?: { field: string; equals?: any; notEquals?: any };
}

export interface ActionTbIpConfig {
  type: "add" | "view" | "edit" | "delete" | "custom" | "expand";
  label?: string;
  icon?: string;
  colorIcon?: string;
  onClick?: (row: any) => void;
}

export interface TbIpConfig {
  paginator?: boolean;
  search?: boolean;
  stt?: boolean;
  showHeader?: boolean;
  showTotalRecord?: boolean;
  expand?: boolean;
  showToolbarAdd?: boolean;
  showToolbarDelete?: boolean;
  showToolbar?: boolean;
  toolbarTitle?: string;
  showCheckBox?: boolean;
  showExpandButton?: boolean;
  minRows?: number;
  onToolbarAdd?: () => void;
  onToolbarDelete?: (selectedRows: any[]) => void;
}

export interface ColumnsTbInput {
  key: string;
  label: string;
  disabled?: boolean | ((rowValue: any) => boolean);
  /** kiểu input cơ bản */
  // type?: "text" | "number" | "date" | "checkbox" | "date-time-string" | "currency" | "select" | "time";
  type?:
    | "text"
    | "number"
    | "date"
    | "time"
    | "checkbox"
    | "select"
    | "combobox"
    | "currency";
  width?: string;
  tooltip?: boolean;
  options?: Array<{
    value: any;
    label: string;
  }>;
  /** Dữ liệu động: Trả về Observable (cho API) hoặc mảng (cho logic local) */
  loadOptions?: (rowValue: any) => Observable<any[]> | any[];
  dependOn?: string;
  defaultValue?: any;
  hidden?: boolean | ((row: any) => boolean);
  formatter?: (value: any, row?: any) => string;
  parser?: (rawValue: any) => any;
  validate?: {
    required?: boolean;
    validators?: ValidatorFn[];
    message?: {
      required?: string;
      minLength?: string;
      maxLength?: string;
      pattern?: string;
      custom?: string;
    };
  };
  /** conditional rules */
  enableWhen?: Condition;
  disableWhen?: Condition;
  requiredWhen?: Condition;
  nameCode?: string;
}

export type Condition = {
  field: string;
  equals?: any;
  notEquals?: any;
};
