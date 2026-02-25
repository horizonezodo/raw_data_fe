export interface CoaAcc {
  id: number;
  orgCode: string;
  coaVersionCode: string;
  coaScope: string;
  accCoaCode: string;
  accCoaName: string;
  isInternal: string;
  isLeaf: number;
  isAllowPosting: number;
  effectiveDate: Date;
  expiryDate: Date;
  accStatus: string;
  parentCode: string;
  accLevel: number;
  accSubLevel: number;
  accType: string;
  accNature: string;
  accScope: string;
  description: string;
  parentName?: string;
  commonName?: string;
  accCoaMap?: string;
}

export interface CoaTreeNode {
  accCoaCode: string;
  accCoaName: string;
  isChecked: boolean;
  expanded: boolean;
  accType: string;
  children: CoaTreeNode[];
}
export interface CoaAccRes {
  id: number;
  accCoaCode: string;
  accCoaName: string;
  accNature: string;
  accLevel: number;
  parentCode: string;
  coaVersionCode: string;
  commonName: string;
  accType: string;
  isInternal: string;
  parentName:string
}
