export interface AuditEntry {
  scope: 'FORM' | 'TABLE';
  key: string;          // form: formName | table: groupIndex-rowIndex
  field: string;        // field name
  label: string;        // label hiển thị
  oldValue: string;
  newValue: string;
  changedAt: string;
  type: string;
}
export interface InterestAuditGroup {
  _uuid: string;
  effectiveDate?: string;
  decisionNo?: string;
  decisionDate?: string;

  expanded?: boolean;
  historyDetails: InterestAuditRow[];
}

export interface InterestAuditRow {
  _uuid: string;

  amtFrom?: number;
  amtTo?: number;

  interestRate?: number;
  interestRateMin?: number;
  interestRateMax?: number;

  floorInterestRate?: number;
  capInterestRate?: number;
}

