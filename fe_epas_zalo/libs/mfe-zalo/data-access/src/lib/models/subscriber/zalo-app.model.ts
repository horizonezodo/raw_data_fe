import { PageableRequest } from '@mfe/service-common';

export interface ZaloApp {
  appId: string;
  maDvi: string;
  appName: string;
  tthaiNvu: string;
  appSecret: string;
  webhookSecret: string;
  webhookVerificationFile: string;
  webhookVerificationContent: string;
}

export interface ZaloAppSearch {
  maDvi: string;
  appId: string;
  label?: string[];
  pageable?: PageableRequest;
}
