import { PageableRequest } from "@epas/core";
export interface LoanSearch {
  filter: string;
  isAdvance: boolean;
  areaCodes: string[];
  pageable?: PageableRequest;
}

export interface Loan {
  loanRequestCode: string;
  customerCode: string;
  customerName: string;
  orgName: string;
  loanRequestDate: string;
  requestedAmt: number;
  approvedAtm: number;
}

