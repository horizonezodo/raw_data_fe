export interface ComCfgSlaTaskDtlModel {
  orgCode?: string;
  taskDefineCode?: string;
  processDefineCode?: string;
  effectiveDate?: Date;
  slaMaxDuration?: number;
  slaWarningDuration?: number;
  slaWarningPercent?: number;
  slaWarningType?:string;
  priorityLevel?: string;
}
