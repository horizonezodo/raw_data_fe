export interface ColumnsTbbeConfig {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'date' | 'link' | 'checkbox';
  onClick?: (row: any) => void;
  maxWidth?: string;
  tooltip?: boolean;
  format?: string;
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
  add?: boolean;
  selectedOne?: boolean;
  nameFieldChecked ?: string;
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
