import { Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@mfe/service-common';
import { PATH, URL_BUS_COMMON } from 'constants';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  constructor(private httpClient: HttpClientService) {
  }

  getDetail(taskId : string) {
    const options: HttpOptions = {
      path: PATH.RULE.GET_ONE,
      url: URL_BUS_COMMON,
      params: {taskId}
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  };
}
