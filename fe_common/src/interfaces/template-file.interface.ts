import { PageableRequest } from '@epas/core';

export interface TemplateFile {
  templateId?: string; // ID duy nhất trong database
  templateCode: string; // Mã template (duy nhất, dùng cho tìm kiếm, mapping)
  fileName: string; // Tên hiển thị của template file
  description?: string; // Mô tả thêm về file
  filePath?: string; // Đường dẫn file (trên server hoặc storage)
  fileSize?: number; // Dung lượng file (tính bằng byte)
  fileMappingPath?: string; // Đường dẫn file Mapping (trên server hoặc storage)
}

export interface TemplateFileSearch {
  label?: Array<{
    key: string;
    value: string;
  }>;
  pageable?: PageableRequest;
}
