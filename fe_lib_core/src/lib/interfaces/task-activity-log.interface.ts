export interface CommentDto {
  content?: string;
  createdByCode?: string;
  createdByName?: string;
  createdByPosition?: string;
  createdTime?: string;
  taskName?: string;
  status?: string;
}

export interface TrackingDto {
  taskName?: string;
  status?: string;
  taskStartTime?: string;
  acceptedDate?: string;
  completeTime?: string;
  executorCode?: string;
  executorName?: string;
}
