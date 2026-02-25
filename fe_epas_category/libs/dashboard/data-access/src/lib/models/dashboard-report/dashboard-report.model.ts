import { KeyValue, PageableRequest } from '@mfe/service-common';

export interface DashboardReport {
  id: number
}

export interface ReportLeaf {
  id: number;
  reportCode: string;
  reportCodeName: string;
  reportGroupCode: string;
  reportSource: string;
  dataSourceType: string;
  reportGroupCodeName?: string;
}

export interface ReportItem {
  reportGroupName: string;
  reports: ReportLeaf[];
}

export interface ReportTreeNode {
  id?: number;
  reportGroupName?: string;
  reportCodeName?: string;
  children?: ReportTreeNode[];
}

export class TodoItemFlatNode {
  level = 0;
  expandable = false;
  id?: number;
  reportGroupName?: string;
  reportCodeName?: string;
}




