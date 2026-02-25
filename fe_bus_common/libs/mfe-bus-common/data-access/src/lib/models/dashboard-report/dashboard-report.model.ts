export interface DashboardReport {
  id: number;
  reportCode: string;
  reportGroupCode: string;
  reportCodeName: string;
  reportCodeNameEn: string;
  dataSourceType: string;
  reportType: string;
  isDisplayHomePage: number;
  templateCode: string;
  reportSource: string;
  reportUrlCheck: string;
  roundingDigits: number;
  decimalPlaces: string;
  separator: string;
  decimalSeparator: string;
  decimalFormat: string;
  dataFormatType: string;
  zeroDisplayFormat: string;
  negativeDisplayFormat: string;
  description: string;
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
