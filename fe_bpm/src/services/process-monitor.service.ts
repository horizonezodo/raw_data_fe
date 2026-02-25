import { PATH } from '@/constants/path.constant';
import { URL_BPM } from '@/constants/url.constant';
import { HistoricActivityInstanceModel } from '@/interfaces/historic-activity-instance.interface';
import { HistoricProcessInstanceModel } from '@/interfaces/historic-process-instance.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProcessMonitorService {
  private readonly httpClient = inject(HttpClientService);

  getStates() {
    const options: HttpOptions = {
      path: PATH.PROCESS.STATE,
      url: URL_BPM,
    };
    return this.httpClient.get<ResponseData<string[]>>(options).pipe(
      map((response: ResponseData<string[]>) => {
        return response;
      }),
    );
  }

  getHistoricProcess(params?: any) {
    const cleanedParams = Object.entries(params || {}).reduce(
      (acc, [key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          acc[key] = value;
        }
        return acc;
      },
      {} as Record<string, any>,
    );

    const options: HttpOptions = {
      path: PATH.HISTORY_MANAGEMENT.GET_HISTORIC_PROCESS,
      url: URL_BPM,
      params: cleanedParams,
    };

    return this.httpClient
      .get<ResponseData<PageResponse<HistoricProcessInstanceModel[]>>>(options)
      .pipe(map((response) => response));
  }

  getBpmnProcess(deploymentId: string) {
    const options: HttpOptions = {
      path: PATH.PROCESS_MANAGEMENT.GET_BPMN + '/' + deploymentId + '/bpmn',
      url: URL_BPM,
      responseType: 'blob',
      observe: 'response',
    };

    return this.httpClient.get(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

  getActivityInstance(params: any) {
    const options: HttpOptions = {
      path: PATH.HISTORY_MANAGEMENT.GET_ACTIVITY_INSTANCE,

      url: URL_BPM,
      params,
    };
    return this.httpClient.get<ResponseData<HistoricActivityInstanceModel[]>>(options).pipe(
      map((response: ResponseData<HistoricActivityInstanceModel[]>) => {
        return response;
      }),
    );
  }

  getListVariable(processInstId: string) {
    const options: HttpOptions = {
      path: PATH.HISTORY_MANAGEMENT.GET_HISTORIC_PROCESS + '/' + processInstId + '/variables',
      url: URL_BPM,
    };

    return this.httpClient.get(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }
}
