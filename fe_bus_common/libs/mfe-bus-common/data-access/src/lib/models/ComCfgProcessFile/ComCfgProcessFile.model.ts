export interface ComCfgProcessFileModel {
  recordStatus?: string;
  isActive?: boolean;
  processFileCode?: string;
  processFileName?: string;
  processTypeCode?: string;
  tabGroupCode?: string;
  tabGroupName?: string;
  fileTypeCode?: string;
  fileTypeName?: string;
  fileType?: string;
  fileSize?: number;
  isPrint?: boolean;
  isUpload?: boolean;
  sortNumber?: number;
  files?: File[];
}
