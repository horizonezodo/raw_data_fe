export interface TaskDecisionUIConfig {
  title: string;
  message: string;
  icon: string;
  successMessage: string;
  textareaPlaceholder?: string;
}

export interface TaskDecisionConfig<T = any> {
  path: string;
  url: string;
  approvalActionConfig: Record<string, TaskDecisionUIConfig>; // Sẽ được set tự động từ core nếu không truyền
}

