import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageableRequest,
  ResponseData,
} from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import { map } from 'rxjs';
import {
  Task,
  TaskSearch,
  TaskStatus,
  TodoTask,
  TodoTaskProps,
} from '../../models';

@Injectable({
  providedIn: 'root',
})
export class DashboardActivityService {
  constructor(private httpClient: HttpClientService) {}

  getTaskSummary(params: TaskSearch) {
    const options: HttpOptions = {
      path: PATH.DASHBOARD_ACTIVITY.GET_TASK_SUMMARY,
      url: URL_BUS_COMMON,
      params,
    };
    return this.httpClient.get<ResponseData<Task[]>>(options).pipe(
      map((res: ResponseData<Task[]>) => {
        return res.data;
      })
    );
  }

  getTaskOverdue(orgCode: String) {
    const options: HttpOptions = {
      path: PATH.DASHBOARD_ACTIVITY.GET_TASK_OVERDUE,
      url: URL_BUS_COMMON,
      params: {
        orgCode,
      },
    };
    return this.httpClient.get<ResponseData<Task[]>>(options).pipe(
      map((res: ResponseData<Task[]>) => {
        return res.data;
      })
    );
  }

  getTaskAssigned(orgCode: string, params: PageableRequest) {
    const options: HttpOptions = {
      path: PATH.DASHBOARD_ACTIVITY.GET_TASK_ASSIGNED,
      url: URL_BUS_COMMON,
      params: {
        orgCode,
        ...params,
      },
    };
    return this.httpClient.get<ResponseData<Task[]>>(options).pipe(
      map((res: ResponseData<Task[]>) => {
        return res.data;
      })
    );
  }

  getTaskStatus(params: TaskSearch) {
    const options: HttpOptions = {
      path: PATH.DASHBOARD_ACTIVITY.GET_TASK_STATUS,
      url: URL_BUS_COMMON,
      params,
    };
    return this.httpClient.get<ResponseData<TaskStatus>>(options).pipe(
      map((res: ResponseData<TaskStatus>) => {
        return res.data;
      })
    );
  }

  getTaskPercentage(params: TaskSearch) {
    const options: HttpOptions = {
      path: PATH.DASHBOARD_ACTIVITY.GET_TASK_PERCENTAGE,
      url: URL_BUS_COMMON,
      params,
    };
    return this.httpClient.get<ResponseData<TaskStatus>>(options).pipe(
      map((res: ResponseData<TaskStatus>) => {
        return res.data;
      })
    );
  }

  getListTask(params: TodoTaskProps) {
    const options: HttpOptions = {
      path: PATH.DASHBOARD_ACTIVITY.GET_TODO_TASK,
      url: URL_BUS_COMMON,
      params,
    };
    return this.httpClient.get<ResponseData<TodoTask>>(options).pipe(
      map((res: ResponseData<TodoTask>) => {
        return res.data;
      })
    );
  }
}
