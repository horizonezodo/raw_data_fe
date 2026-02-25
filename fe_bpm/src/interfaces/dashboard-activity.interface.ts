import { PageableRequest } from '@epas/core';

export type SortablePageRequest = PageableRequest & {
  sort?: string[];
};

export interface TaskSearch extends SortablePageRequest {
  filterDate: string;
  orgCode: string;
}

export interface Task {
  assigneeRuleCode: string;
  assigneeUsername: string;
  assignee: string;
  notStarted: number;
  inProgress: number;
  completed: number;
  total: number;
  isAssigned: boolean;
}

export interface TaskAssign {
  processInstanceCode: string;
  taskDefineName: string;
  acceptedBy: string;
}

export interface TaskStatus {
  notStarted: number;
  inProgress: number;
  completed: number;
  overdue: number;
}

export interface TodoTask {
  processInstanceCode: string;
  processTypeName: string;
  taskDefineName: string;
  slaMaxDuration?: string | null;
  acceptedDate: string;
  slaTaskDeadline?: string | null;
  assignee: string;
  businessStatus: string;
}

export interface TodoTaskProps {
  orgCode?: string | null;
  filterDate?: string | null;
  username?: string | null;
  ruleCode?: string | null;
  listBusinessStatus?: string[] | null;
  slaOverdueDays?: number | null;
}
