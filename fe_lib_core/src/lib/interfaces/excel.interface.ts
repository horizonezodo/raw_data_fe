export interface ExportExcelRequest {
  labels: LabelExcelDto[];
}

export interface LabelExcelDto {
  key: string;
  value: string;
}
