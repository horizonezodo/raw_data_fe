export interface Common {
  commonCode: string;
  commonName: string;
  commonValue?: string;
  parentCode?: string;
  children?: Common[];
  isChecked?: boolean;
}

export interface CtgComCommonModel {
  commonCode: string;
  commonName: string;
  selected: string;
}

