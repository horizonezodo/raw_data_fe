export interface Transaction {
  maLoaiGdich: string;
  tenLoaiGdich: string;
}

export interface TransactionSearch {
  pageable?: {
    page: number;
    size: number;
  };
  maLoaiGdich?: string;
  tenLoaiGdich?: string;
}