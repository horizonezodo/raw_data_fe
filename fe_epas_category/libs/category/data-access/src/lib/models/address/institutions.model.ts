import { PageableRequest } from '@mfe/service-common';

export interface Institution {
  id?: number;
  filter?: string;
  ciCode: string;
  ciFullName: string;
  ciShortName: string;
  ciAbbName: string;
  mbbCode: string;
  cbvCode: string;
  napasCode: string;
  citadCode: string;
  swiftCode: string;
  mbbId: string;
  taxCode: string;
  smsCode: string;
  label?: string[];
  pageable?: PageableRequest
}






