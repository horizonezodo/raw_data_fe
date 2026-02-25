
export interface ScheduleLog {
  id: number;
  cronExpression: string;
  status: string;
  resultMessage: string;
  jobId: number;
  startedAt: string;
  finishedAt: string;
  jobName: string;
}
