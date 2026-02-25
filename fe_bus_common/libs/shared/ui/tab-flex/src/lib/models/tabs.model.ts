export interface TabItem {
  id: number;
  label: string;
  disabled?: boolean;
  customClass?: string;
}

export interface TabConfig {
  backgroundColor?: string;
  textColor?: string;
  activeBackgroundColor?: string;
  activeTextColor?: string;
  disabledBackgroundColor?: string;
  disabledTextColor?: string;
}
