export interface CommonItem {
  id: number;
  commonTypeCode: string;
  commonTypeName: string;
  commonCode: string;
  commonName: string;
  description?: string | null;
  commonValue?: string | null;
  parentCode?: string | null;
  sysMapCode?: string | null;
  sortNumber?: string | null;
  controlType?: string | null;
  commonTypeDisplay?: string; // Format: commonTypeCode - commonTypeName
  commonDisplay?: string;
}

export interface Common {
  commonCode: string;
  commonName: string;
  parentCode: string;
  children?: Common[];
}

export interface SelectOption {
  label: string;
  value: string;
}
