import { PageableRequest } from '@mfe/service-common';

export class SearchProcessModel {
  processInstanceCode?: string;
  processTypeCode: string;
  processTypeCodeList: string[];
  customerCode?: string;
  orgName?: string;
  orgCode?: string;
  fromDate?: string;
  toDate?: string;
  businessStatus: string;
  businessStatusList: string[];
  slaResult: string;
  slaProcessColor: string;
  filter?: string;
  labels?: string[];
  pageable: PageableRequest;
  constructor() {
    this.processTypeCodeList = [];
    this.businessStatusList = [];
    this.businessStatus = '';
  }
}
