export interface OutboundTransactionsModel {
  customerCode?: string;
  customerName?: string;
  processInstanceCode?: string;
  orgName?: string;
  taskName?: string;
  taskStartTime?: string; // hoặc Date nếu muốn xử lý dạng date
  endTime?: string;       // hoặc Date
  userBefore?: string;
  taskId?: string;
  procInstId?: string;
}
