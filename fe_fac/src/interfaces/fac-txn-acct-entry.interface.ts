export interface FacTxnAcctEntry {
  orgCode: string;

  txnDate: Date;

  processInstanceCode: string;
  txnAcctEntryCode: string;

  referenceCode: string;

  entryTypeCode: string;

  voucherTypeCode: string;
  voucherNo: string;
  currencyCode: string;

  entryContent: string;

  entryForeignAmt: number;  
  entryBaseAmt: number;

  entryTaxAmt: number;
  entryFeeAmt: number;
  entryAdjustAmt: number;
  entryReversedAmt: number;

  businessStatus: string;
}
