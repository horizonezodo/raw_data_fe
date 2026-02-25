import { Injectable } from '@angular/core';
import { HttpClientService, HttpOptions } from '@mfe/service-common';
import { PATH, URL_ADMIN } from 'dashboard-constants';
import { map } from 'rxjs';
import { DefinitionJob } from '../../models/schedule/definition-job.model';
import { HttpParams } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class SquartzJobService {
  constructor(private httpClient: HttpClientService) {}

  getAll() {
    const options: HttpOptions = {
      path: PATH.SCHEDULE.GET_ALL,
      url: URL_ADMIN,
    };
    return this.httpClient.get<DefinitionJob[]>(options).pipe(
      map((response: DefinitionJob[]) => {
        return response;
      })
    );
  }

  create(jobName: string, cronExpression: string, topic: string) {
    const params = new HttpParams()
      .append('jobName', jobName)
      .append('cronExpression', cronExpression)
      .append('topic', topic);

    const options: HttpOptions = {
      path: PATH.SCHEDULE.CREATE,
      url: URL_ADMIN,
      params: params,
    };

    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  update(data: DefinitionJob) {
    const options: HttpOptions = {
      path: PATH.SCHEDULE.UPDATE,
      url: URL_ADMIN,
      body: data,
    };

    return this.httpClient.post<DefinitionJob>(options).pipe(
      map((response: DefinitionJob) => {
        return response;
      })
    );
  }

  delete(name: string) {
    const options: HttpOptions = {
      path: PATH.SCHEDULE.DELETE + '/' + name,
      url: URL_ADMIN,
    };

    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  stopJob(name: string) {
    const options: HttpOptions = {
      path: PATH.SCHEDULE.STOP + '/' + name,
      url: URL_ADMIN,
    };

    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  resumeJob(name: string) {
    const options: HttpOptions = {
      path: PATH.SCHEDULE.RESUME + '/' + name,
      url: URL_ADMIN,
    };

    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  jobLog() {
    const options: HttpOptions = {
      path: PATH.EMAIL_LOG.GET_ALL,
      url: URL_ADMIN,
    };

    return this.httpClient.get<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }
}
