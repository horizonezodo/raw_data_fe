import { PageableRequest } from '@mfe/service-common';

export interface Message {
  maMau: string;
  maDvi: string;
  tenDvi: string;
  maDvu: string;
  tenDvu: string;
  ndung: string;
  taiKhoanZalo: string;
  tgianTao: string;
  tthaiGuizns: string;
  tgianGuiTcong: string;
}

export interface MessageSearch {
  maDvu: string;
  maDvi: string;
  tthaiGuizns: string;
  tuNgay: string;
  denNgay: string;
  label?: string[];
  pageable?: PageableRequest;
}

export interface MessageStatistics {
  total: number;
  // success: number;
  // failed: number;
}
