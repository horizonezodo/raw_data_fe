import { SearchFilter } from '@mfe/service-common';

export class CtgComAreaTypeModel {
  areaTypeCode?: string;
  areaTypeName?: string;
  orgCode?: string;
  orgName?: string;
  description?: string;
  isActive?: boolean;
  searchDTO?: SearchFilter;
  labels?: string[];
}
