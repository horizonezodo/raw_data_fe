export interface CapitalUse {
  id?: number;
  capitalUseCode?: string;
  capitalUseName?: string;
  description?: string;
  orgCode?: string;
  capitalUseRateDTOS: CapitalUseRate[];
}

export interface CapitalUseRate {
  id?: number;
  effectiveDate?: Date | string;
  orgCode?: string;
  capitalUseCode?: string;
  rateValueType?: string;
  useLevel?: string;
  rateValue?: number;
  payoutRatio?: number;
}
