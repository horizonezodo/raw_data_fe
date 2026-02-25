import { PageableRequest } from '@mfe/service-common';

export interface Province {
  id?: number;
  countryCode?: string;
  provinceCode?: string;
  provinceName?: string;
  shortName?: string;
  label?: string[];
  pageable?: PageableRequest
}


