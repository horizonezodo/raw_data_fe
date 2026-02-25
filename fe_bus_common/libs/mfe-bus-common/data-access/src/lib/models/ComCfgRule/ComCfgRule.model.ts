import { PageableRequest } from "@mfe/service-common";

export interface ComCfgRule {
    id?: number;
    ruleCode: string;
    ruleName?: string;
    parentCode: string;
    orgCode: string;
    userId: string;
    userIds: string[];
    label?: string[];
    filter?: string;
    pageable: PageableRequest
  }