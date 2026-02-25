import { ThemePalette } from '@angular/material/core';

export interface Columns {
  name: string;
  label: string;
  type?: string;
  onClick?: (row: any) => void;
  weight?: number;
  format?: string;
  visible?: boolean;
}

export interface ActionConfig {
  icon: string;
  color?: ThemePalette;
  colorHex?: string;
  onClick: (row: any) => void;
}

export interface ActionDropdownConfig {
  label: string; // Tên hiển thị
  icon?: string; // Icon (nếu có)
  color: ThemePalette;
  onClick: (row: any) => void; // Sự kiện click
}

export class OptionTable {
  selectOne? = false;
  selectAll? = true;
  sort? = true;
  paginator? = true;
  download? = false;
  deleteAll? = false;
  add? = false;
  addNew? = false;
  action?: ActionConfig[];
  actionDropdown?: ActionDropdownConfig[];
  search? = true;
  showIndicator? = false;
  indicatorKey?: string;
  syncData?: boolean;
}
export interface DeleteAll {
  rows: any;
  length: number;
}

export interface Options {
  value: string;
  label: string;
}
