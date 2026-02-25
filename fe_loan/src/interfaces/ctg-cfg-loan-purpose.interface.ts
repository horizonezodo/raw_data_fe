export interface CtgCfgLoanPurpose {
  purposeCode: string;
  purposeName: string;
  orgCode: string;
  loanLimitMin: number;
  loanLimitMax: number;
  riskLevel: string;
  isActive: number;
  description: string;
}

export interface CtgCfgLoanPurposeResponse {
  id: number;
  purposeCode: string;
  purposeName: string;
  loanLimitMin: number;
  loanLimitMinFormat: string;
  loanLimitMax: number;
  loanLimitMaxFormat: string;
  riskLevel: string;
  isActive: number;
  status: string;
}
