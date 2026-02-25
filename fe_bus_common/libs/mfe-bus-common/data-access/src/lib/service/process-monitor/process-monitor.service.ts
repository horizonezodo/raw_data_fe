import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  PageableRequest,
  ResponseData,
  SearchFilter,
} from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import {
  HistoricActivityInstanceModel,
  HistoricProcessInstanceModel,
  ProcessMonitorModel,
  ProcessNameModel,
  SearchProcessMonitorModel,
  StepHistoryModel,
  TaskModel,
} from 'data-access';
import { map } from 'rxjs';
import { StepModel } from '../../models/process-monitor/step.model';
import { StepInfoModel } from '../../models/process-monitor/step-info.model';

@Injectable({
  providedIn: 'root',
})
export class ProcessMonitorService {
  constructor(private httpClient: HttpClientService) { }

  searchAll(data: PageableRequest) {
    const options: HttpOptions = {
      path: PATH.PROCESS_MONITOR.SEARCH_ALL,
      url: URL_BUS_COMMON,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<ProcessMonitorModel[]>>(options)
      .pipe(
        map((response: ResponseData<ProcessMonitorModel[]>) => {
          return response;
        })
      );
  }

  search(data: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.PROCESS_MONITOR.SEARCH,
      url: URL_BUS_COMMON,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<ProcessMonitorModel[]>>(options)
      .pipe(
        map((response: ResponseData<ProcessMonitorModel[]>) => {
          return response;
        })
      );
  }

  searchAdvance(data: SearchProcessMonitorModel) {
    const options: HttpOptions = {
      path: PATH.PROCESS_MONITOR.SEARCH_ADVANCE,
      url: URL_BUS_COMMON,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<ProcessMonitorModel[]>>(options)
      .pipe(
        map((response: ResponseData<ProcessMonitorModel[]>) => {
          return response;
        })
      );
  }

  getName() {
    const options: HttpOptions = {
      path: PATH.PROCESS_MONITOR.GET_NAME,
      url: URL_BUS_COMMON,
    };
    return this.httpClient.get<ResponseData<ProcessNameModel[]>>(options).pipe(
      map((response: ResponseData<ProcessNameModel[]>) => {
        return response;
      })
    );
  }

  getStates() {
    const options: HttpOptions = {
      path: PATH.PROCESS_MONITOR.GET_STATES,
      url: URL_BUS_COMMON,
    };
    return this.httpClient.get<ResponseData<String[]>>(options).pipe(
      map((response: ResponseData<String[]>) => {
        return response;
      })
    );
  }
  getStepDetail(procInstId: string, actId: string) {
    const options: HttpOptions = {
      path:
        PATH.PROCESS_MONITOR.GET_STEP_DETAIL + '/' + procInstId + '/' + actId,
      url: URL_BUS_COMMON,
    };
    return this.httpClient.get<ResponseData<StepInfoModel>>(options).pipe(
      map((response: ResponseData<StepInfoModel>) => {
        return response;
      })
    );
  }
  getStepsHistory(actId: string, data: PageableRequest) {
    const options: HttpOptions = {
      path: PATH.PROCESS_MONITOR.GET_STEPS_HISTORY + '/' + actId,
      url: URL_BUS_COMMON,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<StepHistoryModel[]>>(options).pipe(
      map((response: ResponseData<StepHistoryModel[]>) => {
        return response;
      })
    );
  }

  searchStepsHistory(actId: string, data: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.PROCESS_MONITOR.SEARCH_STEPS_HISTORY + '/' + actId,
      url: URL_BUS_COMMON,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<StepHistoryModel[]>>(options).pipe(
      map((response: ResponseData<StepHistoryModel[]>) => {
        return response;
      })
    );
  }

  getBpmn(name: string, deploymentId: string) {
    const options: HttpOptions = {
      path:
        PATH.PROCESS_MONITOR.GET_BPMN +
        '?name=' +
        encodeURIComponent(name) +
        '&deploymentId=' +
        deploymentId,
      url: URL_BUS_COMMON,
      responseType: 'blob',
      observe: 'response',
    };

    return this.httpClient.get(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }
  getStatusTask(procInstId: string) {
    const options: HttpOptions = {
      path: PATH.PROCESS_MONITOR.GET_STATUS_TASK + '/' + procInstId,
      url: URL_BUS_COMMON,
    };
    return this.httpClient.get<ResponseData<TaskModel[]>>(options).pipe(
      map((response: ResponseData<TaskModel[]>) => {
        return response;
      })
    );
  }

  getSteps(data: PageableRequest, procInstId: string) {
    const options: HttpOptions = {
      path: PATH.PROCESS_MONITOR.GET_STEP + '/' + procInstId,
      url: URL_BUS_COMMON,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<StepModel[]>>(options).pipe(
      map((response: ResponseData<StepModel[]>) => {
        return response;
      })
    );
  }

  searchSteps(data: SearchFilter, procInstId: string) {
    const options: HttpOptions = {
      path: PATH.PROCESS_MONITOR.SEARCH_STEP + '/' + procInstId,
      url: URL_BUS_COMMON,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<StepModel[]>>(options).pipe(
      map((response: ResponseData<StepModel[]>) => {
        return response;
      })
    );
  }

  ///////////////

  getHistoricProcess(params?: any) {
    const cleanedParams = Object.entries(params || {}).reduce(
      (acc, [key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          acc[key] = value;
        }
        return acc;
      },
      {} as Record<string, any>
    );

    const options: HttpOptions = {
      path: PATH.HISTORY_MANAGEMENT.GET_HISTORIC_PROCESS,
      url: URL_BUS_COMMON,
      params: cleanedParams,
    };

    return this.httpClient
      .get<ResponseData<PageResponse<HistoricProcessInstanceModel[]>>>(options)
      .pipe(map((response) => response));
  }

  getBpmnProcess(deploymentId: string) {
    const options: HttpOptions = {
      path: PATH.PROCESS_MANAGEMENT.GET_BPMN + '/' + deploymentId + '/bpmn',
      url: URL_BUS_COMMON,
      responseType: 'blob',
      observe: 'response',
    };

    return this.httpClient.get(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  getActivityInstance(params: any) {
    const options: HttpOptions = {
      path: PATH.HISTORY_MANAGEMENT.GET_ACTIVITY_INSTANCE,

      url: URL_BUS_COMMON,
      params,
    };
    return this.httpClient
      .get<ResponseData<HistoricActivityInstanceModel[]>>(options)
      .pipe(
        map((response: ResponseData<HistoricActivityInstanceModel[]>) => {
          return response;
        })
      );
  }

  getListVariable(processInstId: string) {
    const options: HttpOptions = {
      path:
        PATH.HISTORY_MANAGEMENT.GET_HISTORIC_PROCESS +
        '/' +
        processInstId +
        '/variables',
      url: URL_BUS_COMMON,
    };

    return this.httpClient.get(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }
}
