export interface Report {
  id: number;
  reportCode: string;
  reportGroupCode: string;
  reportCodeName: string;
  reportGroupCodeName: string | null;
}

export interface ReportGroup {
  reportGroupName: string;
  reports: Report[];
}

export interface ReportExportParams {
  reportName: string;
  [key: string]: any;
}

export interface ReportExportRequest {
  reportCode: string;
  format: 'pdf' | 'xlsx' | 'docx' | string;
  params: ReportExportParams;
}
