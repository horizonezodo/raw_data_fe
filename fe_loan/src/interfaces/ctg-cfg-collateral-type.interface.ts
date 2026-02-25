export interface CtgCfgCollateralType {
  collateralTypeCode: string;
  collateralGroupCode: string;
  collateralTypeName: string;
  orgCode: string;
  deductionRatio: number;
  guaranteeRatio: number;
  riskCoefficient: number;
  isAccountingValue: boolean;
  isAccountingQuantity: boolean;
  description: string;
}

export interface CtgCfgCollateralTypeResponse {
  id: number;
  collateralTypeCode: string;
  collateralTypeName: string;
  deductionRatio: number;
  deductionRatioFormat: string;
  deductionRatioVi: string;
  guaranteeRatio: number;
  guaranteeRatioFormat: string;
  guaranteeRatioVi: string;
  riskCoefficient: number;
  riskCoefficientFormat: string;
  riskCoefficientVi: string;
  isActive: number;
  status: string;
}
