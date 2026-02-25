export interface UserTask{
  processInstanceId:string;
  taskId:string;
  businessKey:string;
  approvalAction:string;
  taskComment:string;
}

export interface UserTaskDecision{
  task:UserTask;
  customerName:string;
  processInstanceCode:string;
}
