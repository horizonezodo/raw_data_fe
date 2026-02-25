export interface ComInfLogActivity{
  activityId:number;
  eventTime:Date;
  username:string;
  functionCode:string;
  actionName:string;
  durationTime:number;
  clientIp:string;
  browserInfo:string;
  statusCode:string;
  eventTimeString:string;
  requestPayload:string;

}
