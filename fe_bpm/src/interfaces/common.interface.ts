export interface Common {
    commonCode: string;
    commonName: string;
    parentCode: string;
    children?: Common[];
}

export interface CtgComCommonModel {
  commonCode: string;
  commonName: string;
  selected: string;
}

