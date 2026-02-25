import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, PageResponse, ResponseData, SearchFilter } from '@mfe/service-common';
import { PATH,URL_BUS_COMMON } from 'constants';
import { ComCfgRule } from '../../models';


@Injectable({
  providedIn: 'root'
})
export class ComCfgRuleService {

  constructor(private httpClient: HttpClientService) {}

  findAll(data: ComCfgRule) {
    const options: HttpOptions = {
      path: PATH.RULE.GET_ALL,
      url: URL_BUS_COMMON,
      body: {...data}
    };
    return this.httpClient.post<ResponseData<PageResponse<ComCfgRule[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<ComCfgRule[]>>) => {
        return response;
      })
    );
  };

  findOne(id: string){
    const options: HttpOptions = {
      path: PATH.RULE.GET_ONE + '/' + id,
      url: URL_BUS_COMMON,
    };
    return this.httpClient.get<ResponseData<ComCfgRule>>(options).pipe(
      map((response:ResponseData<ComCfgRule>) => {
        return response;
      })
    );
  }


  create(data: ComCfgRule) {
    const options: HttpOptions = {
      path: PATH.RULE.CREATE,
      url: URL_BUS_COMMON,
      body: {...data}
    };
    return this.httpClient.post<ResponseData<ComCfgRule>>(options).pipe(
      map((response: ResponseData<ComCfgRule>) => {
        return response;
      })
    );
  }

  addUserToRule(data: ComCfgRule) {
    const options: HttpOptions = {
      path: PATH.RULE.ADD_USER_TO_RULE,
      url: URL_BUS_COMMON,
      body: {...data}
    };
    return this.httpClient.put<ResponseData<ComCfgRule>>(options).pipe(
      map((response: ResponseData<ComCfgRule>) => {
        return response;
      })
    );
  }


  updateUserFromRule(id:string , data:ComCfgRule) {
    const options: HttpOptions = {
      path: PATH.RULE.UPDATE_USER_FROM_RULE + "/" + id,
      url: URL_BUS_COMMON,
      body: {...data}
    };
    return this.httpClient.put<ResponseData<ComCfgRule>>(options).pipe(
      map((response: ResponseData<ComCfgRule>) => {
        return response;
      })
    );
  }

  downloadExcel(data: ComCfgRule, fileName: string) {
    const options: HttpOptions = {
      path: PATH.RULE.EXPORT_EXCEL + '/' + fileName,
      url: URL_BUS_COMMON,
      responseType: 'blob' as 'json',
      observe: 'response',
      body: {...data}
    };
    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  searchAll(data?: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.RULE.SEARCH,
      url: URL_BUS_COMMON,
      body: {...data}
    };
    return this.httpClient.post<ResponseData<PageResponse<ComCfgRule[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<ComCfgRule[]>>) => {
        return response;
      })
    );
  };

  searchAllData(data?: ComCfgRule) {
    const options: HttpOptions = {
      path: PATH.RULE.SEARCH_ALL,
      url: URL_BUS_COMMON,
      body: {...data}
    };
    return this.httpClient.post<ResponseData<PageResponse<ComCfgRule[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<ComCfgRule[]>>) => {
        return response;
      })
    );
  };

  update(id: string, data: ComCfgRule) {
    const options: HttpOptions = {
      path: PATH.RULE.UPDATE_PARENT_CODE + '/' + id,
      url: URL_BUS_COMMON,
      body: {...data}
    };
    return this.httpClient.put<ResponseData<ComCfgRule>>(options).pipe(
      map((response: ResponseData<ComCfgRule>) => {
        return response;
      })
    );
  }


  delete(id: string) {
    const options: HttpOptions = {
      path: PATH.RULE.DELETE_RULE + '/' + id,
      url: URL_BUS_COMMON
    };
    return this.httpClient.delete<ResponseData<ComCfgRule>>(options).pipe(
      map((response: ResponseData<ComCfgRule>) => {
        return response;
      })
    );
  }

}
