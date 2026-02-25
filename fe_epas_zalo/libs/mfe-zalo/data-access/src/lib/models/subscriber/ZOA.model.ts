import { PageableRequest } from "@mfe/service-common";

export interface ZOA {
  maDvi?: string;
  tenDvi?: string;
  maZoa: string;
  tenZoa?: string;
  tenVtat?: string;
};

export interface DviItem {
  maDvi: string;
  tenDvi: string;
}

export interface ZOASearch {
  label?: string[];
  pageable?: PageableRequest;
}
