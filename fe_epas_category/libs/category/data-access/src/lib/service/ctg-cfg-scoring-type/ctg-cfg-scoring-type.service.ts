import { Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
} from '@mfe/service-common';
import { PATH, URL_CATEGORY } from 'category-constants';
import { CtgCfgScoringTypeModel } from '../../models';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CtgCfgScoringTypeService {
  constructor(private httpClient: HttpClientService) {}

  getAll() {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_TYPE.GET_ALL,
      url: URL_CATEGORY,
    };
    return this.httpClient
      .get<ResponseData<CtgCfgScoringTypeModel[]>>(options)
      .pipe(
        map((response: ResponseData<CtgCfgScoringTypeModel[]>) => {
          return response;
        })
      );
  }

  searchAll(data:any){
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_TYPE.SEARCH,
      url: URL_CATEGORY,
      params:data
    };
    return this.httpClient
      .get<ResponseData<PageResponse<CtgCfgScoringTypeModel[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<CtgCfgScoringTypeModel[]>>) => {
          return response;
        })
      );
  }

  downloadExcel(keyword: string, fileName: string, labels: string[]) {
      const options: HttpOptions = {
        path:
          PATH.CTG_CFG_SCORING_TYPE.EXPORT_EXCEL +
          '/' +
          fileName +
          '?keyword=' +
          keyword,
        url: URL_CATEGORY,
        responseType: 'blob',
        observe: 'response',
        body: labels,
      };
      return this.httpClient.post<any>(options).pipe(
        map((response: any) => {
          return response;
        })
      );
    }
  
    create(data: CtgCfgScoringTypeModel) {
      const options: HttpOptions = {
        path: PATH.CTG_CFG_SCORING_TYPE.CREATE,
        url: URL_CATEGORY,
        body: { ...data },
      };
      return this.httpClient.post<String>(options).pipe(
        map((response: String) => {
          return response;
        })
      );
    }

    update(data: CtgCfgScoringTypeModel) {
      const options: HttpOptions = {
        path: PATH.CTG_CFG_SCORING_TYPE.UPDATE,
        url: URL_CATEGORY,
        body: { ...data },
      };
      return this.httpClient.put<any>(options).pipe(
        map((response: any) => {
          return response;
        })
      );
    }
  
    getDetail(scoringTypeCode?: string) {
      const options: HttpOptions = {
        path: PATH.CTG_CFG_SCORING_TYPE.GET_DETAIL,
        url: URL_CATEGORY,
        params: { scoringTypeCode: scoringTypeCode },
      };
      return this.httpClient.get<CtgCfgScoringTypeModel>(options).pipe(
        map((response: CtgCfgScoringTypeModel) => {
          return response;
        })
      );
    }

    delete(scoringTypeCode: string) {
      const options: HttpOptions = {
        path: PATH.CTG_CFG_SCORING_TYPE.DELETE,
        url: URL_CATEGORY,
        params: { scoringTypeCode: scoringTypeCode },
      };
      return this.httpClient.delete<void>(options).pipe(
        map((response: void) => {
          return response;
        })
      );
    }

    uploadFile(file:File,objectCode:string){
      const formData = new FormData();
  formData.append('file', file);          // trùng tên với @RequestParam("file")
  formData.append('objectCode', objectCode); // trùng tên với @RequestParam String objectCode
      const options: HttpOptions = {
        path: PATH.CTG_CFG_SCORING_TYPE.UPLOAD_FILE,
        url: URL_CATEGORY,
       body: formData,
      };

      console.log(options);

      return this.httpClient.post<void>(options).pipe(
        map((response: void) => {
          return response;
        })
      );
    }

    downloadFile(objectCode:string){
      const options: HttpOptions = {
        path: PATH.CTG_CFG_SCORING_TYPE.DOWNLOAD_FILE,
        url: URL_CATEGORY,
        params: {objectCode: objectCode },
        responseType: 'blob',
      observe: 'response',
      };
      return this.httpClient.post<any>(options).pipe(
        map((response: any) => {
          return response;
        })
      );
    }


     deleteFile(objectCode: string) {
      const options: HttpOptions = {
        path: PATH.CTG_CFG_SCORING_TYPE.DELETE_FILE,
        url: URL_CATEGORY,
        params: { objectCode: objectCode },
      };
      return this.httpClient.delete<void>(options).pipe(
        map((response: void) => {
          return response;
        })
      );
    }

    checkExist(scoringTypeCode: string) {
    const options: HttpOptions = {
      path: PATH.CTG_CFG_SCORING_TYPE.CHECK_EXIST,
      url: URL_CATEGORY,
      params: {
        scoringTypeCode: scoringTypeCode,
      },
    };
    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((res: ResponseData<boolean>) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      })
    );
  }

}
