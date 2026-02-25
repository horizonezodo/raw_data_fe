import { BtnVariant, BtnSize, BtnColor, BtnCustomType } from "./btn.interface";

export interface ConfirmDialogTextareaConfig {
  placeholder?: string;
  maxLength?: number;
  rows?: number;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  value?: string;
}

export interface ConfirmDialogButtonConfig {
  customType?: BtnCustomType;
  icon?: string;
  color?: BtnColor;
  type?: BtnVariant;
  size?: BtnSize;
  bgColorHex?: string;
  colorTextHex?: string;
  class?: string;
  tooltip?: string;
}

export interface ConfirmDialogData {
  title?: string;
  message?: string | string[];
  confirmText?: string;
  cancelText?: string;
  textarea?: ConfirmDialogTextareaConfig;
  confirmButton?: ConfirmDialogButtonConfig;
  cancelButton?: ConfirmDialogButtonConfig;
}
