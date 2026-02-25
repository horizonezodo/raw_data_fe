export interface ItemMenuReport {
  commonName: string;
  reportGroup: ItemMenuReportGroup[];
}

export interface ItemMenuReportGroup {
  reportGroupCode: string;
  reportGroupName: string;
  description?: string;
  searchFilter?: string;
  labels?: string;
}
