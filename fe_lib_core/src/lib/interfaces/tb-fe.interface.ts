export interface ColumnsTbfeConfig {
  key: string;
  label: string;
  type?:
    | "text"
    | "number"
    | "date"
    | "link"
    | "date-time-string"
    | "date-time-iso"
    | "input"
    | "select"
    | "select-search"
    | "combobox"
    | "date-input"
    | "textarea"
    | "multiline-text";
  onClick?: (row: any) => void;
  maxWidth?: string;
  tooltip?: boolean;
  format?: string;
  highlightWidth?: any;
  highlightHeight?: any;
  highlight?: boolean;
  width?: string;
  isFormatDateTime?: boolean;
  highlightMap?: { [key: string]: string };
  typeInput?: "text" | "number" | "date" | "link" | "popup";
  inputWidth?: string;
  disabled?: boolean;
  nameCode?: string;
  /**
   * Danh sách option cho cột có type = 'select'
   * value: giá trị lưu trong row[column.key]
   * label: text hiển thị
   */
  selectOptions?: {
    value: any;
    label: string;
  }[];

  /**
   * Hàm tùy biến hiển thị. Nhận value và row, trả về chuỗi hiển thị.
   */
  displayFn?: (value: any, row: any) => string;

  /**
   * Số dòng mặc định cho textarea (type = 'textarea')
   * Mặc định: 3
   */
  rows?: number;
  /**
   * Tự động điều chỉnh chiều cao textarea theo nội dung
   * Mặc định: true
   */
  autoResize?: boolean;
}

export interface ActionTbfeConfig {
  type: "add" | "view" | "edit" | "delete" | "custom";
  label?: string;
  icon?: string;
  colorIcon?: string;
  onClick: (row: any) => void;
}

export interface TbfeConfig {
  select?: boolean;
  sort?: boolean;
  paginator?: boolean;
  downloadExcel?: boolean;
  viewColumn?: boolean;
  search?: boolean;
  stt?: boolean;
  emitOnSortChange?: boolean;
  add?: boolean;
  selectedOne?: boolean;
  nameFieldChecked?: string;
  nameFieldShowAction?: string;
  showHeader?: boolean;
  showTotalRecord?: boolean;
  rowActive?: boolean;
  actionDropdown?: boolean;
  dragDrop?: boolean;
}
