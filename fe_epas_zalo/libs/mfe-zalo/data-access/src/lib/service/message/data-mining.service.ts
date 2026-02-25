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
import { DataMining, DataMiningSearch } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class DataMiningService {
  constructor(private httpClient: HttpClientService) {}

  findAll(data?: any) {
    const options: HttpOptions = {
      path: PATH.DATA_MINING.GET_ALL,
      url: URL_ZALO,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<DataMining[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<DataMining[]>>) => {
          return response;
        })
      );
  }

  searchAll(data?: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.DATA_MINING.SEARCH_ALL,
      url: URL_ZALO,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<DataMining[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<DataMining[]>>) => {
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

  listTrangThaiTin(maDmuc: string) {
    const options: HttpOptions = {
      path: PATH.DATA_MINING.LIST_TRANG_THAI_TIN,
      url: URL_ZALO,
      params: { maDmuc: maDmuc },
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  listNhomDichVu() {
    const options: HttpOptions = {
      path: PATH.DATA_MINING.LIST_NHOM_DICH_VU,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  downloadExcel(data: DataMiningSearch, fileName: string) {
    const options: HttpOptions = {
      path: PATH.DATA_MINING.DOWNLOAD_EXCEL + '/' + fileName,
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
}
