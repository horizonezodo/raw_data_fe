import { PATH } from '@/constants/path.constant';
import { URL_BPM } from '@/constants/url.constant';
import {
  SortablePageRequest,
  Task,
  TaskSearch,
  TaskStatus,
  TodoTask,
  TodoTaskProps,
} from '@/interfaces/dashboard-activity.interface';
import { Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DashboardActivityService {
  constructor(private readonly httpClient: HttpClientService) {}

  getTaskSummary(params: TaskSearch) {
    const options: HttpOptions = {
      path: PATH.DASHBOARD_ACTIVITY.GET_TASK_SUMMARY,
      url: URL_BPM,
      params,
    };
    return this.httpClient.get<ResponseData<Task[]>>(options).pipe(
      map((res: ResponseData<Task[]>) => {
        return res.data;
      }),
    );
  }

  getTaskOverdue(orgCode: string) {
    const options: HttpOptions = {
      path: PATH.DASHBOARD_ACTIVITY.GET_TASK_OVERDUE,
      url: URL_BPM,
      params: {
        orgCode,
      },
    };
    return this.httpClient.get<ResponseData<Task[]>>(options).pipe(
      map((res: ResponseData<Task[]>) => {
        return res.data;
      }),
    );
  }

  getTaskAssigned(orgCode: string, params: SortablePageRequest) {
    const options: HttpOptions = {
      path: PATH.DASHBOARD_ACTIVITY.GET_TASK_ASSIGNED,
      url: URL_BPM,
      params: {
        orgCode,
        ...params,
      },
    };
    return this.httpClient.get<ResponseData<Task[]>>(options).pipe(
      map((res: ResponseData<Task[]>) => {
        return res.data;
      }),
    );
  }

  getTaskStatus(params: TaskSearch) {
    const options: HttpOptions = {
      path: PATH.DASHBOARD_ACTIVITY.GET_TASK_STATUS,
      url: URL_BPM,
      params,
    };
    return this.httpClient.get<ResponseData<TaskStatus>>(options).pipe(
      map((res: ResponseData<TaskStatus>) => {
        return res.data;
      }),
    );
  }

  getTaskPercentage(params: TaskSearch) {
    const options: HttpOptions = {
      path: PATH.DASHBOARD_ACTIVITY.GET_TASK_PERCENTAGE,
      url: URL_BPM,
      params,
    };
    return this.httpClient.get<ResponseData<TaskStatus>>(options).pipe(
      map((res: ResponseData<TaskStatus>) => {
        return res.data;
      }),
    );
  }

  getListTask(params: TodoTaskProps) {
    const options: HttpOptions = {
      path: PATH.DASHBOARD_ACTIVITY.GET_TODO_TASK,
      url: URL_BPM,
      params,
    };
    return this.httpClient.get<ResponseData<TodoTask>>(options).pipe(
      map((res: ResponseData<TodoTask>) => {
        return res.data;
      }),
    );
  }
}
