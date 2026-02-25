export const dataSourceType = {
  MSBI: 'MSBI',
  TABLEAU: 'TABLEAU',
  CORE: 'CORE',
} as const;

export const reportType = {
  CM036001: 'CM036.001',
} as const;

export const commonReportTypeCode = {
  CM036: 'CM036',
  CM037: 'CM037',
  CM038: 'CM038',
  CM039: 'CM039',
  CM040: 'CM040',
  CM041: 'CM041',
  CM042: 'CM042',
  CM043: 'CM043',
  CM044: 'CM044',
  CM045: 'CM045',
  CM046: 'CM046',
  CM047: 'CM047',
  CM048: 'CM048',
} as const;

export type DataSourceType = keyof typeof dataSourceType;
export type ReportType = keyof typeof reportType;
export type CommonReportTypeCode = keyof typeof commonReportTypeCode;
