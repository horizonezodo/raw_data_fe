export interface CtgInfEconomicType {
  economicTypeCode: string;
  economicTypeName: string;
  orgCode: string;
  isActive: number;
  description: string;
}

export interface CtgInfEconomicTypeResponse {
  id: number;
  economicTypeCode: string;
  economicTypeName: string;
  orgCode: string;
  isActive: string;
  status: string;
}
