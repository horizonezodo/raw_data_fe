export interface Tenant{
  id:number;
  tenantId:string;
  dbType:string;
  jdbcUrl:string;
  username:string;
  password:string;
  driverClass:string; 
  active:string;
  issuerUri:string;
}
