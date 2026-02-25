import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { HttpClientService, HttpOptions, PageResponse, ResponseData, SearchFilter } from '@mfe/service-common';
import { PATH, URL_ZALO } from "mfe-zalo/constant";
import { Service, ServiceDetail, ServiceSearch } from "../../models";

@Injectable({
  providedIn: 'root'
})
export class ServiceService {
  constructor(private httpClient: HttpClientService) { }

  findAll(data?: ServiceSearch) {
    const options: HttpOptions = {
      path: PATH.SERVICE.GET_ALL,
      url: URL_ZALO,
      body: { ...data }
    };
    return this.httpClient.post<ResponseData<PageResponse<Service[]>>>(options).pipe(
      map((response: ResponseData<PageResponse<Service[]>>) => response)
    );
  };

  create(data: ServiceDetail) {
    const options: HttpOptions = {
      path: PATH.SERVICE.CREATE,
      url: URL_ZALO,
      body: { ...data }
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  update(data: ServiceDetail) {
    const options: HttpOptions = {
      path: PATH.SERVICE.UPDATE,
      url: URL_ZALO,
      body: { ...data }
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  delete(ids: string[]) {
    const options: HttpOptions = {
      path: PATH.SERVICE.DELETE,
      url: URL_ZALO,
      body: ids
    };
    return this.httpClient.delete<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  getCommonData(mdm?: string, mdmct?: string) {
    const options: HttpOptions = {
      path: PATH.SERVICE.COMMON_DATA + `?mdm=${mdm}&mdmct=${mdmct}`,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  getListTThai() {
    const options: HttpOptions = {
      path: PATH.SUBSCRIBER.LIST_TTHAI_NVU,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  getChiTietDvu(maDichVu: string) {
    const options: HttpOptions = {
      path: PATH.SERVICE.GET_CHI_TIET_DVU,
      url: URL_ZALO,
      params: { maDichVu: maDichVu }
    };
    return this.httpClient.post<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  getListGoiDvu() {
    const options: HttpOptions = {
      path: PATH.SERVICE.GET_GOI_DVU,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  getLoaiDvu(maLoaiDvu?: string) {
    const options: HttpOptions = {
      path: PATH.SERVICE.GET_LOAI_DVU,
      url: URL_ZALO,
      params: { maLoaiDvu: maLoaiDvu ? maLoaiDvu : '' }
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  getListLoaiGiaoDich() {
    const options: HttpOptions = {
      path: PATH.SERVICE.GET_LOAI_GIAO_DICH,
      url: URL_ZALO,
      params: {}
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  downloadExcel(data: ServiceSearch) {
    const options: HttpOptions = {
      path: PATH.SERVICE.DOWNLOAD_EXCEL,
      url: URL_ZALO,
      responseType: 'blob',
      observe: 'response',
      body: { ...data }
    };
    return this.httpClient.post<any>(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }

  getListDVi() {
    const options: HttpOptions = {
      path: PATH.SERVICE.GET_LIST_DVI,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  getListZoaId(maDvi: string) {
    const options: HttpOptions = {
      path: PATH.SERVICE.GET_LIST_ZOA + `?maDvi=${maDvi}`,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  getListMauBieu(zoaId: string) {
    const options: HttpOptions = {
      path: PATH.SERVICE.GET_LIST_MAU_BIEU + `?zoaId=${zoaId}`,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  getPreviewMau(maMau: string) {
    const options: HttpOptions = {
      path: PATH.SERVICE.GET_PREVIEW_MAU + `?maMau=${maMau}`,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }
}
