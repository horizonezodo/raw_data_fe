export interface HrmCfgOrgUnit {
  orgCode: string;
  orgUnitCode: string;
  orgUnitName: string;
  parentCode: string;
  unitTypeCode: string;
  orgLevelCode: string;
  description?: string;
  isActive: boolean;
}

export interface HrmCfgOrgUnitSearch {
  id: number;
  orgCode: string;
  orgUnitCode: string;
  orgUnitName: string;
  parentCode: string;
  unitTypeCode: string;
  orgLevelCode: string;
  description?: string;
  isActive: boolean;
}

export interface OrgUnitOptions {
  orgCode: string;
  orgUnitCode: string;
  orgUnitName: string;
}
