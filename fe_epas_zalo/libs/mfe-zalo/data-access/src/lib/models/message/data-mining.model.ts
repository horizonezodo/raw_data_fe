import { PageableRequest } from '@mfe/service-common';

export interface DataMining {
  maZns: string;
  maDvi: string;
  tenDvi: string;
  maDvu: string;
  tenDvu: string;
  ndung: string;
  tkhoanNhan: string;
  maKhachHangNhan: string;
  tenKhachHangNhan: string;
  tgianTao: string;
  tgianGuiTcong: string;
  tthaiGuizns: string;
  donGia: number;
}

export interface DataMiningSearch {
  tuNgay: string;
  denNgay: string;
  maDvi: string;
  maDvuList: string[];
  tthaiGuizns: string;
  label?: string[];
  pageable?: PageableRequest;
}

export interface CheckboxNode {
  id: string;
  name: string;
  completed: boolean;
  children?: CheckboxNode[];
}
