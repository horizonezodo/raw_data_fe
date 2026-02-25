import { PageableRequest } from '@mfe/service-common';

export class SearchProcessMonitorModel {
  procDefId: string;
  procInstId: string;
  businessKey: string;
  fromStartTime: string;
  toStartTime: string;
  fromEndTime: string;
  toEndTime: string;
  state: string;
  pageable: PageableRequest;
}
