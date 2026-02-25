export interface ProcessModel {
  customerCode: string;
  customerName: string;
  processInstanceCode: string;
  orgName: string;
  taskId: string;
  procInstId: string;
  taskName: string;
  processTypeCode: string;
  processTypeName: string;
  createdBy: string;
  slaMaxDuration: number;
  slaMaxDurationFormat: string;
  createdDate: Date;
  createdDateFormat: string;
  slaProcessDeadline: Date;
  slaProcessDeadlineFormat?: string;
  modifiedDate: Date;
  description: string;
  modifiedDateFormat: string;
  businessStatus: string;
  slaResult: string;
  slaWarningDuration: number;
  slaWarningType: string;
  slaWarningPercent: number;
}
