import { inject, Injectable } from '@angular/core';

import { map } from 'rxjs';
import { HttpClientService, HttpOptions, PageableRequest, ResponseData } from '@epas/core';
import { ComCfgSla } from '@/interfaces/ComCfgSla.interface';
import { PATH } from '@/constants/path.constant';
import { URL_BPM } from '@/constants/url.constant';
import { ComCfgSlaTaskDtlModel } from '@/interfaces/ComCfgSlaTaskDtl.interface';
import { TaskModel } from '@/interfaces/Task.interface';

@Injectable({
  providedIn: 'root',
})
export class ComCfgSlaTaskService {
  private readonly httpClient = inject(HttpClientService);

  createTask(data: ComCfgSla) {
    const options: HttpOptions = {
      path: PATH.SLA_TASK.CREATE,
      url: URL_BPM,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<string>>(options).pipe(
      map((response: ResponseData<string>) => {
        return response;
      }),
    );
  }

  getListTasks(processId?: string) {
    const options: HttpOptions = {
      path: PATH.SLA_TASK.GET_LIST_TASK,
      url: URL_BPM,
      params: { processId },
    };

    return this.httpClient.get<ResponseData<TaskModel[]>>(options).pipe(
      map((response: ResponseData<TaskModel[]>) => {
        return response;
      }),
    );
  }

  getInfoTasks(processDefineCode?: string, orgCode?: string) {
    const options: HttpOptions = {
      path: PATH.SLA_TASK.GET_INFO_TASK + '/' + processDefineCode + '/' + orgCode,
      url: URL_BPM,
    };

    return this.httpClient.get<ResponseData<ComCfgSla>>(options).pipe(
      map((response: ResponseData<ComCfgSla>) => {
        return response;
      }),
    );
  }
  getDetailTasks(processDefineCode?: string, orgCode?: string, data?: PageableRequest) {
    const options: HttpOptions = {
      path: PATH.SLA_TASK.GET_TASK_DETAIL + '/' + processDefineCode + '/' + orgCode,
      url: URL_BPM,
      body: { ...data },
    };

    return this.httpClient.post<ResponseData<ComCfgSlaTaskDtlModel[]>>(options).pipe(
      map((response: ResponseData<ComCfgSlaTaskDtlModel[]>) => {
        return response;
      }),
    );
  }
  getSumSlaWarningPercent() {
    const options: HttpOptions = {
      path: PATH.SLA_TASK.GET_SUM_SLA_WARNING_PERCENT,
      url: URL_BPM,
    };
    return this.httpClient.get<ResponseData<number>>(options).pipe(
      map((response: ResponseData<number>) => {
        return response;
      }),
    );
  }

  getSumSlaDuration() {
    const options: HttpOptions = {
      path: PATH.SLA_TASK.GET_SUM_SLA_DURATION,
      url: URL_BPM,
    };
    return this.httpClient.get<ResponseData<number>>(options).pipe(
      map((response: ResponseData<number>) => {
        return response;
      }),
    );
  }

  getSumSlaWarningDuration() {
    const options: HttpOptions = {
      path: PATH.SLA_TASK.GET_SUM_SLA_WARNING_DURATION,
      url: URL_BPM,
    };
    return this.httpClient.get<ResponseData<number>>(options).pipe(
      map((response: ResponseData<number>) => {
        return response;
      }),
    );
  }

  updateTask(data: ComCfgSla) {
    const options: HttpOptions = {
      path: PATH.SLA_TASK.UPDATE_TASK,
      url: URL_BPM,
      body: { ...data },
    };
    console.log(options);
    return this.httpClient.put<ResponseData<string>>(options).pipe(
      map((response: ResponseData<string>) => {
        return response;
      }),
    );
  }
  deleteTask(data: ComCfgSla) {
    const options: HttpOptions = {
      path: PATH.SLA_TASK.DELETE_TASK,
      url: URL_BPM,
      body: { ...data },
    };
    return this.httpClient.delete<ResponseData<string>>(options).pipe(
      map((response: ResponseData<string>) => {
        return response;
      }),
    );
  }
}
