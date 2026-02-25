export interface ProcessType {
  id: string;
  processTypeCode?: string;
  processTypeName?: string;
}

export interface ProcessTypeSearch {
  keyword?: string,
  orgCode?: string,
  moduleCode?: string,
}
