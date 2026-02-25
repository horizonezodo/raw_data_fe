import { PageableRequest } from '@epas/core';

export interface ComCfgProcessTypeModel {
  processTypeCode: string;
  processTypeName: string;
  processGroupCode: string;
}

export interface CtgCfgProcessGroupModel {
  processGroupCode: string;
  processGroupName: string;
  cfgProcessTypeDtoList: CtgCfgProcessEachModel[];
}

export interface CtgCfgProcessEachModel {
  processTypeCode: string;
  processTypeName: string;
}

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

export class SearchProcessModel {
  processInstanceCode?: string;
  processTypeCode?: string;
  processTypeCodeList: string[];
  customerCode?: string;
  orgName?: string;
  orgCode?: string;
  fromDate?: string;
  toDate?: string;
  businessStatus: string;
  businessStatusList: string[];
  slaResult?: string;
  slaProcessColor?: string;
  filter?: string;
  labels?: string[];
  pageable?: PageableRequest;
  constructor() {
    this.processTypeCodeList = [];
    this.businessStatusList = [];
    this.businessStatus = '';
  }
}

export class StateModel {
  code: string;
  name: string;

  constructor(code: string, name: string) {
    this.code = code;
    this.name = name;
  }
}

export interface ProcessTypeSearch {
  keyword : string;
  pageNumber : number;
  pageSize : number;
  sortBy: string;
  sortDirection: string;
}
