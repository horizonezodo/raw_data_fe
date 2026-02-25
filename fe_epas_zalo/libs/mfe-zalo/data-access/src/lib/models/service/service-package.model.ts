import { PageableRequestK } from "@mfe/service-common";

export interface ServicePackage {
  oaId?: string;
  maGoiDvu: string;
  nguoiNhap?: string;
  ngayNhap?: string;
  nguoiSua?: string;
  tenGoiDvu: string;
  tthaiNvu: string;
  mota?: string;
  zssDvuDtoList?: any;
}

export interface ServicePackageSearch {
  maGoiDvu?: string;
  tenGoiDvu?: string;
  tthaiNvu?: string;
  pageable?: PageableRequestK;
}

export interface TTinChungData {
  maGoiDvu: string;
  tenGoiDvu: string;
  moTa: string;
  tThaiNvu: string;
}

export interface MappingDvuData {
  maDvu: string,
  tenDvu: string,
  maLoaiDvu: string,
  tenLoaiDvu: string
}

export interface ServicePackageDetail {
  tTinChungDto: TTinChungData;
  mappingDvuDtos: MappingDvuData[];
}

export interface StatusServicePackageDetail {
  maDmucCtiet: string;
  tenDmucCtiet: string;
}