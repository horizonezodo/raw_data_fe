export interface ColumnsTbbeConfig {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'date' | 'link' | 'checkbox' | 'date-time-string';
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

}

export interface ActionTbbeConfig {
  type: 'add' | 'view' | 'edit' | 'delete' | 'custom';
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
  showHeader?: boolean;
  showTotalRecord?: boolean;
  indicatorKey?: string;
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
  customType?: 'complete' | 'cancel' | 'back' | 'loan' | 'save' | 'add';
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

export interface HeaderMenuButton{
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
