export interface ProcessInstanceDTO {
  id?: string;
  processDefinitionId?: string;
  businessKey?: string;
  ended?: boolean;
  suspended?: boolean;
}
