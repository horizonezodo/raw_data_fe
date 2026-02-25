import { Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import { InfUserDto, MonitorTaskSearchRequest } from 'data-access';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class TaskMonitorService {
  constructor(private httpClient: HttpClientService) {}

  search(data: any) {
    const options: HttpOptions = {
      path: PATH.TASK_MONITOR.SEARCH,
      url: URL_BUS_COMMON,
      params: { ...data },
    };
    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  searchAdvance(data: MonitorTaskSearchRequest, pageRequest: any) {
    const options: HttpOptions = {
      path: PATH.TASK_MONITOR.SEARCH_ADVANCE,
      url: URL_BUS_COMMON,
      body: { ...data },
      params: {
        ...pageRequest
      }
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  getUsers(ruleCode: string) {
    const options: HttpOptions = {
      path: PATH.RULE.GET_USERS_BY_RULE_CODE + `/${ruleCode}/users`,
      url: URL_BUS_COMMON,
    };
    return this.httpClient.get<ResponseData<InfUserDto[]>>(options).pipe(
      map((response: ResponseData<InfUserDto[]>) => {
        return response;
      })
    );
  }

  resumeTask(taskId: string) {
    const options: HttpOptions = {
      path: PATH.TASK_MONITOR.RESUME_TASK + `/${taskId}/activate`,
      url: URL_BUS_COMMON,
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  suspendTask(taskId: string) {
    const options: HttpOptions = {
      path: PATH.TASK_MONITOR.SUSPEND_TASK + `/${taskId}/suspend`,
      url: URL_BUS_COMMON,
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  assignToUser(taskId: string, assigneeId: string) {
    const options: HttpOptions = {
      path: PATH.TASK_MONITOR.ASSIGN_TO_USER + `/${taskId}/assignee`,
      url: URL_BUS_COMMON,
      params: {
        assignee: assigneeId
      }
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  changeIsSuspend(taskId: string, isSuspend: number) {
    const options: HttpOptions = {
      path: PATH.TASK_MONITOR.CHANGE_STATUS_SUSPEND + `/${taskId}`,
      url: URL_BUS_COMMON,
      params: {
        isSuspend: isSuspend
      }
    };
    return this.httpClient.put<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }
}
