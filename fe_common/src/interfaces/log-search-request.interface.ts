export interface LogSearchRequest{
 fromDate: Date | null;
  toDate: Date | null;
  browserInfo:string;
  username:string;
  clientIp:string;
  tableName:string;
}
