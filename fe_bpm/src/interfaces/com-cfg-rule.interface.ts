import { PageableRequest } from "@epas/core";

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

export interface ComInfUser {
  id: string;
  username: string;
  firstName?: string;
  lastName?: string;
  fullname?: string;
}
