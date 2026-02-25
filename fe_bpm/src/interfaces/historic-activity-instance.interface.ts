export class HistoricActivityInstanceModel {
  id!: string;
  processDefinitionId!: string;
  processDefinitionKey!: string;
  processDefinitionName!: string;
  processInstanceId!: string;
  executionId!: string;
  activityId!: string;
  activityName!: string;
  activityType!: string;
  assignee!: string;
  startTime!: Date;
  endTime!: Date;
  startTimeFormat!: string;
  endTimeFormat!: string;
  durationInMillis!: number;
  deleteReason!: string;
  tenantId!: string;
  state!: string;
}
