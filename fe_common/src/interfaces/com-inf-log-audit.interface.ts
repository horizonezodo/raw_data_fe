export interface ComInfLogAudit{
  auditId:number;
  tableName:string;
  fieldName:string;
  oldValue:string;
  newValue:string;
  username:string;
  eventTime:Date;
  eventTimeString:string;
  clientIp:string;
  browserInfo:string;
  requestId:string;
}
