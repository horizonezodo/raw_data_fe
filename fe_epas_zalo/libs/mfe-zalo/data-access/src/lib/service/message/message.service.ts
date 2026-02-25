import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
  SearchFilter,
} from '@mfe/service-common';
import { PATH, URL_ZALO } from 'mfe-zalo/constant';
import { Message, MessageSearch, MessageStatistics } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class MessageService {
  constructor(private httpClient: HttpClientService) {}

  findAll(data?: any) {
    const options: HttpOptions = {
      path: PATH.MESSAGE.GET_ALL,
      url: URL_ZALO,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<Message[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<Message[]>>) => {
          return response;
        })
      );
  }

  searchAll(data?: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.MESSAGE.SEARCH_ALL,
      url: URL_ZALO,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<Message[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<Message[]>>) => {
          return response;
        })
      );
  }

  listTenDonVi() {
    const options: HttpOptions = {
      path: PATH.MESSAGE.LIST_TEN_DON_VI,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  listTenDichVu() {
    const options: HttpOptions = {
      path: PATH.MESSAGE.LIST_TEN_DICH_VU,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  listTrangThaiTinNhan(maDmuc: string) {
    const options: HttpOptions = {
      path: PATH.MESSAGE.LIST_TRANG_THAI_TIN,
      url: URL_ZALO,
      params: {
        maDmuc: maDmuc,
      },
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  downloadExcel(data: MessageSearch, fileName: string) {
    const options: HttpOptions = {
      path: PATH.MESSAGE.DOWNLOAD_EXCEL + '/' + fileName,
      url: URL_ZALO,
      responseType: 'blob',
      observe: 'response',
      body: { ...data },
    };
    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  getMessageStatistics(data?: any) {
    const options: HttpOptions = {
      path: PATH.MESSAGE.MESSAGE_STATISTICS,
      url: URL_ZALO,
      body: { ...data },
    };
    return this.httpClient.post<ResponseData<MessageStatistics>>(options).pipe(
      map((response: ResponseData<MessageStatistics>) => {
        return response;
      })
    );
  }
}
