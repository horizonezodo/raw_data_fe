export interface DepProductDtlModel {
  id: string;
  orgCode: string;
  ibmDepProductCode: string;
  effectiveDate: Date;
  interestCalcMethod: string;
  interestBaseCode: string;
  interestDateMethod: string;
  isPartialWithdraw: number;
  isEarlySettlement: number;
  interestStartMethod: string;
  maturityDateRule: string;
  description: string;

  interestCalcMethodName: string;
  interestDateMethodName: string;
  interestBaseCodeName: string;
}

