import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { DefinitionJob } from '@/interfaces/definition-job.interface';
import { Injectable, inject } from '@angular/core';
import { HttpClientService, HttpOptions, PageableRequest, ResponseData, SearchFilter } from '@epas/core';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SquartzJobService {
  private readonly httpClient = inject(HttpClientService);

  private get baseUrl() {
    return PATH.SCHEDULE.CREATE; 
  }

  private mapToDefinitionJob(item: any): DefinitionJob {
    return {
      id: item.id,
      name: item.jobName,
      cronExpression: item.cronExpr,
      topic: item.description,
      status: item.isActive === 1 ? 'ACTIVE' : 'INACTIVE',
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }

  getAll(data: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.SCHEDULE.GET_ALL,
      url: URL_COMMON,
      params: { ...data },
    };

    return this.httpClient.get<ResponseData<any>>(options).pipe(
    map((res) => {
      const { content = [], totalElements } = res?.data || {};
      const mappedContent = content.map((item: any) => this.mapToDefinitionJob(item));
        return { 
          content: mappedContent, 
          totalElements: totalElements ?? mappedContent.length 
        };
      })
    );
  }

  create(jobName: string, cronExpression: string, topic: string) {
    const options: HttpOptions = {
      path: this.baseUrl,
      url: URL_COMMON,
      body: {
        jobName,
        cronExpr: cronExpression,
        description: topic,
        isActive: 1,
      },
    };
    return this.httpClient.post<ResponseData<any>>(options); 
  }

  update(id: number, data: DefinitionJob) {
    const options: HttpOptions = {
      path: `${this.baseUrl}/${id}`,
      url: URL_COMMON,
      body: {
        jobName: data.name,
        cronExpr: data.cronExpression,
        description: data.topic,
      },
    };
    return this.httpClient.put<ResponseData<any>>(options);
  }

  delete(id: number, deleteLogs: boolean = false) {
    const options: HttpOptions = {
      path: `${this.baseUrl}/${id}`,
      url: URL_COMMON,
      params: { deleteLogs } 
    };
    return this.httpClient.delete<ResponseData<any>>(options);
  }

  stopJob(id: number) {
    return this.httpClient.post({
      path: `${this.baseUrl}/${id}/stop`,
      url: URL_COMMON
    });
  }

  resumeJob(id: number) {
    return this.httpClient.post({
      path: `${this.baseUrl}/${id}/start`,
      url: URL_COMMON
    });
  }

  jobLog(request: PageableRequest) {
    const options: HttpOptions = {
      path: PATH.SCHEDULE.JOB_LOG,
      url: URL_COMMON,
      params: {
        ...request,
      },
    };

    return this.httpClient.get<ResponseData<any>>(options);
  }
}
