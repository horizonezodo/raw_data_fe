export class CtgCfgInterestRateDtlModel {
  id?:number;
  interestCode?: string;
  orgCode?: string;
  isActive?: boolean;
  interestRate?: number;
  interestRateFormat?:string
  negotiatedRate?: number;
  negotiatedRateFormat?:string
  previousRate?: number;
  previousRateFormat?:string;
  effectiveDate?: Date;
  amountFrom?: number;
  amountTo?: number;
  docNo?: string;
  docEffectiveDate?: Date;
}
