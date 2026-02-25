export interface UserTaskDTO {
  processInstanceId?: string;
  taskId?: string;
  businessKey?: string;
  approvalAction?: string;
  taskComment?: string;
}

export interface FileRequestDTO {
  filePaths?: Record<string, string>;
}

export interface BusTaskDecisionDTO {
  task: UserTaskDTO;
  customerName?: string;
  processInstanceCode?: string;
}

export interface ProcessInstanceDTO {
  id?: string;
  processDefinitionId?: string;
  businessKey?: string;
  ended?: boolean;
  suspended?: boolean;
}

export interface AttachmentDTO {
  fileName?: string;
  filePath?: string;
  fileSize?: number;
  fileType?: string;
  processFileCode?: string;
}
