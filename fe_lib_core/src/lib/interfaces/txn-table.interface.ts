import { BtnCustomType } from "./btn.interface";

export interface TxnTableConfig {
  showHeader?: boolean;
  showSearch?: boolean;
  showDownloadExcel?: boolean;
  showViewColumn?: boolean;
  showPagination?: boolean;
  showSelection?: boolean;
  showRowNumber?: boolean;
  showActions?: boolean; // Hiển thị cột actions riêng
  actionsColumn?: Partial<TxnTableColumn>; // Tùy chỉnh nhãn / width cột actions
  pageSizeOptions?: number[];
  defaultPageSize?: number;
  searchPlaceholder?: string;
  rowIdentifierKey?: string; // Key để identify row (default: 'code' hoặc 'id')
  height?: string; // Custom height cho table (ví dụ: '500px', '100%', 'calc(100vh - 200px)')
  selectionVisibleField?: string; // Tên field trong data (boolean) để xác định có hiện checkbox hay không
}

export interface TxnTableColumn {
  key: string;
  label: string;
  visible?: boolean;
  width?: string;
  minWidth?: string;
  align?: "left" | "center" | "right";
  cellTemplate?: string; // Template reference name (optional, auto-mapped from key if not provided)
  headerClass?: string;
  cellClass?: string;
  sortable?: boolean;
}

export interface TxnTableHeaderButton {
  label: string;
  icon?: string;
  customType?: BtnCustomType;
  bgColorHex?: string;
  colorTextHex?: string;
  tooltip?: string;
  visible?: boolean;
  disabled?: boolean;
  onClick?: (event?: Event) => void;
}

export interface TxnTablePageChangeEvent {
  pageIndex: number;
  pageSize: number;
}
