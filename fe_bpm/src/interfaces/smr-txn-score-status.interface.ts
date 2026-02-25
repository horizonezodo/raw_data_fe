export interface SmrTxnScoreStatusDTO {
  actionName: string;
  statusCode: string;
  statusName: string;
  transionComment: string;
  txnUserId: string;
  txnUserName: string;
  transitionAt: Date;
}

export interface CtgCfgResourceMappingDTO {
  resourceCode: string;
  resourceName: string;
}

export interface ResourceMappingDto {
  id: number;
  resourceCode: string;
  resourceName: string;
  active?: boolean;
}

export interface LoginInfo {
  username: string;
  resource: ResourceMappingDto;
}
