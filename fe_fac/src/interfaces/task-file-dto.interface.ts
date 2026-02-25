export interface TaskFileDTO {
  fileCode?: string;
  fileName?: string;
  sortNumber?: number;
  files?: FileDetailDto[];
}

export interface FileDetailDto {
  fileCode?: string;
  fileName?: string;
  filePath?: string;
  fileSize?: number;
  fileType?: string;
}
