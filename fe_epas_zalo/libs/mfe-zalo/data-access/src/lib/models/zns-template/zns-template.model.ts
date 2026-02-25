import { PageableRequest } from '@mfe/service-common';

export interface ZnsTemplate {
  maDvi: string;
  tenDvi: string;
  zoaId: string;
  maMau: string;
  maMauDtac: string;
  tenMau: string;
  loaiZns: string;
  maCluongMau: string;
  donGia: number;
  tthaiNv: string;
  tthaiZns: string;
  lyDo: string;
}

export interface ZnsTemplateSearch {
  maLoaiMau: string;
  tthaiZns: string;
  tthaiNvu: string;
  maDvi: string;
  label?: string[];
  pageable?: PageableRequest;
}

export interface MauBang {
  maMau: string;
  tdeBang: string;
  ndungBang: string;
}

export interface MauButton {
  maMau?: string;
  loaiButton: string;
  ndung: string;
  lket: string;
}

export interface CaiDatTSo {
  maMau?: string;
  tenTso: string;
  maCtaoGtriTso: string;
  tsoDtac: string;
  ndungTso: string;
}

export interface ZnsTemplateDetail {
  maDvi: string;
  tenDvi?: string;
  zoaId: string;
  maMau: string | null;
  tenMau: string;
  loaiZns: string;
  maLoaiMau: string;
  donGia: number;
  loaiHanh: string;

  // Logo
  logoSang: string;
  tenLogoSang: string;
  logoToi: string;
  tenLogoToi: string;

  // Hình ảnh
  anh1?: string;
  tenAnh1?: string;
  anh2?: string;
  tenAnh2?: string;
  anh3?: string;
  tenAnh3?: string;

  // Nội dung chính
  tdeMau: string;
  ndungTde: string;
  ghiChu: string;

  // Văn bản
  vban1: string | null;
  vban2: string | null;
  vban3: string | null;
  vban4: string | null;

  // Các danh sách con
  mauBangs: MauBang[];
  mauButtons: MauButton[];
  caiDatTSo: CaiDatTSo[];

  // Thanh toán
  maNganHang?: string | null;
  tenTKhoan?: string | null;
  stk?: string | null;
  soTien?: Number | null;
  noiDungCKhoan?: string | null;
}
