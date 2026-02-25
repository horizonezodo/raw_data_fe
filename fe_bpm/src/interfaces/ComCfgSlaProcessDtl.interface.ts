export interface ComCfgSlaProcessDtlModel {
  slaWarningType?: string;
  slaMaxDuration?: number;
  slaWarningPercent?: number;
  slaWarningDuration?: number;
  effectiveDate?: Date;
  processDefineCode?: string;
  orgCode?: string;
  isActive?: string;
}

export interface PriorityLevel {
  label: string;
  value: string;
}
