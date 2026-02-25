import { CtgComCommonModel } from '@/interfaces/common.interface';

export interface TaskModel {
  taskId: string;
  taskName: string;

  slaMaxDuration?: number;
  slaWarningDuration?: number;
  slaWarningPercent?: number;
  priorityLevel?: CtgComCommonModel[];
  priorityLevelSelect: string;
}

export interface Task {
  actId: string;
  endTime: Date;
}
