import { PageableRequest } from '@mfe/service-common';

export interface District {
  id?: number;
  countryCode?: string;
  provinceCode?: string;
  districtCode?: string;
  districtName?: string;
  shortName?: string;
  label?: string[];
  pageable?: PageableRequest
}

