export interface MonitorTaskResponse {
  taskId: string;
  procInstId_: string;
  processInstanceCode: string;
  taskDefineName: string;
  createDate: Date | string;
  taskUpdateTime: Date | string;
  assignTo: string;
  businessStatus: string;
  ruleCode: string;
  isSuspend: boolean;
  businessStatusVi?: string;
}

export interface MonitorTaskSearchRequest {
  taskId: string;
  procInstId_: string;
  processInstanceCode: string;
  createdDateStart: string;
  createdDateEnd: string;
  taskUpdateTimeStart: string;
  taskUpdateTimeEnd: string;
  businessStatus: string;
}

export interface InfUserDto {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
}
