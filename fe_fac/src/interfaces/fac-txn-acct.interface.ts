export interface FacTxnAcct {
  orgCode: string;

  txnDate: Date;
  txnTime: Date;
  processTypeCoe: string;
  processInstanceCode: string;

  txnContent: string;
  referenceCode: string;

  objectTypeCode: string;
  objectTxnCode: string;
  objectTxnName: string;

  address: string;
  identificationId: string;

  issueDate: Date;
  issuePlace: string;

  currencyCode: string;

  totalForeignAmt: number;
  totalBaseAmt: number;

  totalTaxAmt: number;
  totalFeeAmt: number;
  totalAdjustAmt: number;
  totalReversedAmt: number;

  businessStatus: string;
}
