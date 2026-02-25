export interface InboundTransactionsModel{
  customerCode?: string;
  customerName?: string;
  processInstanceCode?: string;
  orgName?: string;
  taskName?: string;
  taskStartTime?: string; // or Date
  userBefore?: string;
  taskId?: string;
  procInstId?: string;
}
