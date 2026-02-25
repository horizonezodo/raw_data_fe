export interface ColumnsTbbeConfig {
  key: string;
  label: string;
  type?:
    | "text"
    | "number"
    | "date"
    | "link"
    | "date-time-string"
    | "date-time-iso"
    | "currency"
    | "input"
    | "select"
    | "textarea";
  onClick?: (row: any) => void;
  maxWidth?: string;
  tooltip?: boolean;
  format?: string;
  highlight?: boolean;
  highlightMap?: { [key: string]: string };
  highlightWidth?: string;
  highlightHeight?: string;
  isFormatDateTime?: boolean;
  width?: string;
  editable?: boolean; // Xác định cột có thể edit hay không, mặc định là true
  typeInput?: "text" | "number" | "date" | "link";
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

export interface ActionTbbeConfig {
  type: "add" | "view" | "edit" | "delete" | "custom";
  label?: string;
  icon?: string;
  colorIcon?: string;
  onClick: (row: any) => void;
}

export interface TbbeConfig {
  select?: boolean;
  sort?: boolean;
  paginator?: boolean;
  downloadExcel?: boolean;
  viewColumn?: boolean;
  search?: boolean;
  stt?: boolean;
  emitOnSortChange?: boolean;
  selectedOne?: boolean;
  nameFieldChecked?: string;
  nameFieldShowAction?: string;
  showHeader?: boolean;
  showTotalRecord?: boolean;
  indicatorKey?: string;
  rowEdit?: boolean;
  rowActive?: boolean;
  actionDropdown?: boolean;
}

export interface SearchChangedEvent {
  searchTerm: string; // Từ khóa tìm kiếm
  paginator: {
    pageIndex: number; // Trang hiện tại
    pageSize: number; // Số dòng trên mỗi trang
  };
  sort: {
    active: string; // Cột đang được sắp xếp
    direction: string; // Hướng sắp xếp (asc, desc, hoặc "")
  };
}

export interface HeaderButtonConfig {
  key: string;
  label: string;
  customType?:
    | "complete"
    | "cancel"
    | "back"
    | "loan"
    | "save"
    | "add"
    | "delete";
  icon?: string;
  bgColorHex?: string;
  colorTextHex?: string;
  disabled?: boolean;
  visible?: boolean;
  tooltip?: string;
  onClick: (event?: any) => void;
}

export interface HeaderButtonClickEvent {
  key: string;
  data?: {
    selectedItems: any[];
    allData: any[];
    event?: any;
  };
}

export interface HeaderMenuItem {
  label: string;
  icon?: string;
  color?: string;
  textColor?: string;
  onClick: () => void;
}

export interface HeaderMenuButton {
  label: string;
  icon?: string;
  bgColorHex?: string;
  colorTextHex?: string;
  customType?: string;
  tooltip?: string;
  disabled?: boolean;
  isListBtn?: boolean;
  menuItems?: HeaderMenuItem[];
}

export interface RowEditEvent {
  data: any; // Dữ liệu mới nếu save hoặc dữ liệu cũ nếu cancel
  type: "save" | "cancel";
  dataTable: any[]; // Mảng dữ liệu data table hiện tại
}
