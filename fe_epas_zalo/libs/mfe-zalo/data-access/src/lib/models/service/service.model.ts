import { PageableRequestK } from "@mfe/service-common";

export interface Service {
  maDvu: string;
  tenDvu: string;
  maLoaiDvu: string;
  tenLoaiDvu: string;
  trangThai: string;
  ngayNhap: string;
}

export interface ServiceSearch {
  loaiDvu?: string;
  trangThaiDvu?: string;
  pageable?: PageableRequestK;
}

export interface ServiceDetail {
  ttchungDto: ServiceInfo;
  gdvDtos: ServicePackageMapping[];
  gdDtos: TemplateMapping[];
  tempDtos: TransactionMapping[];
}

export interface ServiceInfo {
  maDvu?: string;
  tenDvu: string;
  maLoaiDvu: string;
  dvuLQuan: string;
  tthaiNvu: string;
  mota: string;
  hthucGui: string;
  tgianGui: string;
  gioBdauGui: string;
  gioKthucGui: string;
  soLguiTbai: string;
}

export interface ServicePackageMapping {
  maGoiDvu: string;
  tenGoiDvu: string;
  mota: string;
  tthaiNvu: string;
  ngayTao: string;
}

export interface TransactionMapping {
  maLoaiGdich: string;
  tenLoaiGdich: string;
}

export interface TemplateMapping {
  maDvi: string;
  tenDvi: string;
  zoaId: string;
  maMau: string;
  tenMau: string;
}
