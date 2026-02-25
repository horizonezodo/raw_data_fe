import { SearchFilter } from '@mfe/service-common';

export class ComCfgReportGroupModel {
  reportGroupCode?: string;
  sortNumber?: number;
  reportGroupName?: string;
  nameEng?: string;
  description?: string;
  searchFilter?: SearchFilter;
  labels?: Array<{
    key?: string;
    value?: string;
  }>;
}

export interface ReportGroupItem {
  reportGroupCode: string;
  reportGroupName: string;
  reportGroupDisplay: string;
}
