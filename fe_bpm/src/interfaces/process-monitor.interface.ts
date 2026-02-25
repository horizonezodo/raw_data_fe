export interface ProcessMonitorModel {
  name: string;
  procInstId: string;
  businessKey: string;
  startTime: Date;
  endTime: Date;
  startTime1: string;
  endTime1: string;
  state: string;
  resourceName: string;
  deploymentId: string;
}

export class SearchHistoricProcessModel {
  id!: string;
  processDefinitionId!: string;
  processDefinitionKey!: string;
  processDefinitionName!: string;
  businessKey!: string;
  startTimeFrom!: string;
  startTimeTo!: string;
  endTimeFrom!:string;
  endTimeTo!:string;
  state!:string;
}
