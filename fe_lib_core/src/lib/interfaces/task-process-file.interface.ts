export interface FileDto {
  fileId?: string;
  fileName?: string;
  filePath?: string;
  fileSize?: number;
  fileType?: string;
}

export interface ProcessFileDto {
  processFileCode?: string;
  processFileName?: string;
  files?: FileDto[];
}

export interface ComCfgProcessFileDto {
  processFileCode: string;
  processFileName: string;
  fileSize?: number;
  isAvatar?: number;
  isSent?: number;
  isPrint?: number;
  fileType?: string;
  fileTypeCode?: string;
}
