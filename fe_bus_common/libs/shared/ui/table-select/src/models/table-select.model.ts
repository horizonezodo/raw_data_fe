export enum SortDirection {
  ASC = 'asc',
  DESC = 'desc',
  NONE = 'none',
}

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  primaryKey?: boolean;
  width?: number;
}

export interface TableConfig {
  title?: string;
  showSearch?: boolean;
  showIndex?: boolean;
}

export interface TableAction {
  label: string;
  icon?: string;
  color?: any;
  bgColorHex?: string;
  colorTextHex?: string;
  customType?: string;
  width?: number;
  action: (selectedItems: any[]) => void;
  btnSelect?: boolean;
}
