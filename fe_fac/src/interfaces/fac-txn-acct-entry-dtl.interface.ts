export interface FacTxnAcctEntryDtl {
  orgCode?: string;

  txnDate?: Date;

  txnAcctEntryDtlCode?: string;

  referenceCode?: string;

  processInstanceCode?: string;

  txnAcctEntryCode?: string;

  entryType?: string;

  accNo?: string;

  accClassCode?: string;

  accCoaCode?: string;

  currencyCode?: string;

  exchangeRate?: number;

  lineForeignAmt?: number;

  lineBaseAmt?: number;

  businessStatus?: string;
}
