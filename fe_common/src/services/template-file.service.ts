import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { TemplateFile, TemplateFileSearch } from '@/interfaces/template-file.interface';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, PageResponse, ResponseData } from '@epas/core';

import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class TemplateFileService {
  private readonly httpClient = inject(HttpClientService);

  getAll(params?: any) {
    const options: HttpOptions = {
      path: PATH.TEMPLATE_FILE.GET_ALL,
      url: URL_COMMON,
      params,
    };

    return this.httpClient.get<ResponseData<PageResponse<TemplateFile[]>>>(options).pipe(
      map((res) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      }),
    );
  }

  getDetail(templateCode: string) {
    const options: HttpOptions = {
      path: PATH.TEMPLATE_FILE.GET_DETAIL + '/' + templateCode,
      url: URL_COMMON,
    };

    return this.httpClient
      .get<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  create(data: FormData) {
    const options: HttpOptions = {
      path: PATH.TEMPLATE_FILE.CREATE,
      url: URL_COMMON,
      body: data,
    };

    return this.httpClient
      .post<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  update(templateCode: string, data: FormData) {
    const options: HttpOptions = {
      path: PATH.TEMPLATE_FILE.UPDATE + '/' + templateCode,
      url: URL_COMMON,
      body: data,
    };

    return this.httpClient
      .put<ResponseData<any>>(options)
      .pipe(map((response: ResponseData<any>) => response));
  }

  delete(templateCode: string) {
    const options: HttpOptions = {
      path: PATH.TEMPLATE_FILE.DELETE + '/' + templateCode,
      url: URL_COMMON,
    };
    return this.httpClient.delete<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      }),
    );
  }

  removeFile(templateCode: string) {
    const options: HttpOptions = {
      path: PATH.TEMPLATE_FILE.REMOVE_FILE + '/' + templateCode,
      url: URL_COMMON,
    };
    return this.httpClient.delete<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      }),
    );
  }

  downloadExcel(data: TemplateFileSearch, fileName: string) {
    const options: HttpOptions = {
      path: PATH.TEMPLATE_FILE.EXPORT_EXCEL + '/' + fileName,
      url: URL_COMMON,
      responseType: 'blob',
      observe: 'response',
      body: { ...data },
    };
    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

  downloadFile(templateCode: string) {
    const options: HttpOptions = {
      path: PATH.TEMPLATE_FILE.DOWNLOAD_FILE + '/' + templateCode,
      url: URL_COMMON,
      responseType: 'blob',
      observe: 'response',
      headers: {
        Accept: 'application/octet-stream',
      },
    };
    return this.httpClient.get<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }

  downloadFileMapping(templateCode: string) {
    const options: HttpOptions = {
      path: PATH.TEMPLATE_FILE.DOWNLOAD_FILE_MAPPING + '/' + templateCode,
      url: URL_COMMON,
      responseType: 'blob',
      observe: 'response',
      headers: {
        Accept: 'application/octet-stream',
      },
    };
    return this.httpClient.get<any>(options).pipe(
      map((response: any) => {
        return response;
      }),
    );
  }
}
