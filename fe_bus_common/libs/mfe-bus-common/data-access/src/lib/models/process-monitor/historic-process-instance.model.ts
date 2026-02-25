export interface HistoricProcessInstanceModel {
  id: string;
  processDefinitionId: string;
  processDefinitionKey: string;
  processDefinitionName: string;
  businessKey: string;
  startTime: Date;
  startTimeFormat:string;
  endTime: Date;
  endTimeFormat:string;
  durationInMillis: number;
  startUserId: string;
  deleteReason: string;
  superProcessInstanceId: string;
  superCaseInstanceId: string;
  caseInstanceId: string;
  tenantId: string;
  state: string;
}
