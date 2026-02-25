import {
  CommentDto,
  TrackingDto,
} from "../../interfaces/task-activity-log.interface";

export type BpmTabType = "business" | "processFile" | "audit" | "activityLog";

export interface BpmTabConfig {
  id: number;
  label: string;
  type?: BpmTabType;
}

export interface BpmData {
  taskProcessFiles?: any[];
  taskAudits?: any[];
  taskComments?: CommentDto[];
  taskTrackings?: TrackingDto[];
  processInstanceCode?: string;
}

export type BpmTabMode = "edit" | "approve" | "view";

// Service interface for handling BPM actions (for custom override)
export interface BpmActionService {
  onComplete?: () => void;
  onApprove?: () => void;
  onReject?: () => void;
  onCancel?: () => void;
  onSaveDraft?: () => void;
  onBack?: () => void;
}

export interface BpmButtonConfig {
  showComplete?: boolean;
  showApprove?: boolean;
  showReject?: boolean;
  showCancel?: boolean;
  showSaveDraft?: boolean;
  showBack?: boolean;
}

// Configuration for automatic BPM action handling
export interface BpmActionConfig {
  taskId?: string;
  processInstanceCode?: string;
  service: any; // BPM service with submitApproveTask, submitEditTask, saveDraft, startProcess methods
  getBusinessData: () => any; // Function to get current business data
  getProcessFiles?: () => any[]; // Function to get current process files
  getExistingProcessFiles?: () => any[]; // Function to get existing process files
  redirectPath?: string; // Path to redirect after action (default: '/bpm/transaction-inbox')
  audits?: any[]; // For edit mode
  originalBusinessData?: any; // For edit mode
  formGroup?: any; // For validation in edit/init mode
  buttons?: BpmButtonConfig;
  processDefinitionKey?: string;
}
