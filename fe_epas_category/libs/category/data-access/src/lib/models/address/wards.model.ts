import { PageableRequest } from '@mfe/service-common';

export interface Ward {
  id?: number;
  countryCode?: string;
  provinceCode?: string;
  districtCode?: string;
  wardCode?: string;
  wardName?: string;
  shortName?: string;
  label?: string[];
  pageable?: PageableRequest
}


