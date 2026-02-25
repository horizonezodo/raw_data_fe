import { KeyValue, PageableRequest } from '@mfe/service-common';

export interface EmailLog {
  id: number;
  processInstanceCode?: string;
  mailTemplateCode?: string;
  mailSubject?: string;
  sendTime?: string;
  mailStatus?: string;
}

export interface EmailLogSearchFilter {
  processInstanceCode?: string;
  mailTemplateCode?: string;
  mailSubject?: string;
  mailStatus?: string;
  fromDate?: string;
  toDate?: string;
  globalKeyword?: string;
  labels?: KeyValue[];
  pageable?: PageableRequest;
}

export interface EmailLogDetail {
  id: number;
  processInstanceCode?: string;
  mailTempCode?: string;
  mailSubject?: string;
  sendTime?: string;
  mailStatus?: string;
  toEmails?: string;
  ccEmails?: string;
  bccEmails?: string;
  description?: string;
  mailBody?: string;
}
