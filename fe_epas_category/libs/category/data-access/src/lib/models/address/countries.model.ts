import { PageableRequest } from '@mfe/service-common';

export interface Country {
  id?: number;
  countryCode?: string;
  countryName?: string;
  shortName?: string;
  label?: string[];
  pageable?: PageableRequest
}

