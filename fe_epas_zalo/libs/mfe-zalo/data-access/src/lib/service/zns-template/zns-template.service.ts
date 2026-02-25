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
import {
  ZnsTemplate,
  ZnsTemplateDetail,
  ZnsTemplateSearch,
} from '../../models/';

@Injectable({
  providedIn: 'root',
})
export class ZnsTemplateService {
  constructor(private httpClient: HttpClientService) {}

  findAll(data?: any) {
    const options: HttpOptions = {
      path: PATH.ZNS_TEMPLATE.GET_ALL,
      url: URL_ZALO,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<ZnsTemplate[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<ZnsTemplate[]>>) => {
          return response;
        })
      );
  }

  searchAll(data?: SearchFilter) {
    const options: HttpOptions = {
      path: PATH.ZNS_TEMPLATE.SEARCH_ALL,
      url: URL_ZALO,
      body: { ...data },
    };
    return this.httpClient
      .post<ResponseData<PageResponse<ZnsTemplate[]>>>(options)
      .pipe(
        map((response: ResponseData<PageResponse<ZnsTemplate[]>>) => {
          return response;
        })
      );
  }

  listTenDvi() {
    const options: HttpOptions = {
      path: PATH.ZNS_TEMPLATE.LIST_TEN_DVI,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  listTenDonVi() {
    const options: HttpOptions = {
      path: PATH.ZNS_TEMPLATE.LIST_TEN_DON_VI,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  listZoaID(maDvi: string) {
    const options: HttpOptions = {
      path: PATH.SUBSCRIBER.LIST_ZOA_ID,
      url: URL_ZALO,
      params: {
        maDvi: maDvi,
      },
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  listLoaiNoiDungMau() {
    const options: HttpOptions = {
      path: PATH.ZNS_TEMPLATE.LIST_LOAI_NOI_DUNG_MAU,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  listTrangThaiMau() {
    const options: HttpOptions = {
      path: PATH.ZNS_TEMPLATE.LIST_TRANG_THAI_MAU,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  listMucDichGui() {
    const options: HttpOptions = {
      path: PATH.ZNS_TEMPLATE.LIST_MUC_DICH_GUI,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  listTrangThaiNvu() {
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

  listLoaiButton() {
    const options: HttpOptions = {
      path: PATH.ZNS_TEMPLATE.LIST_LOAI_BUTTON,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  listCtaoTso() {
    const options: HttpOptions = {
      path: PATH.ZNS_TEMPLATE.LIST_CTAO_TSO,
      url: URL_ZALO,
    };
    return this.httpClient.get<ResponseData<any[]>>(options).pipe(
      map((response: ResponseData<any[]>) => {
        return response;
      })
    );
  }

  listLoaiZNS(maDmuc: string) {
    const options: HttpOptions = {
      path: PATH.ZNS_TEMPLATE.COMMON,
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

  listLoaiTso(maDmuc: string) {
    const options: HttpOptions = {
      path: PATH.ZNS_TEMPLATE.COMMON,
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

  listNganHang(maDmuc: string) {
    const options: HttpOptions = {
      path: PATH.ZNS_TEMPLATE.COMMON,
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

  findOne(maMau: string) {
    const options: HttpOptions = {
      path: PATH.ZNS_TEMPLATE.DETAIL,
      url: URL_ZALO,
      params: { maMau: maMau },
    };
    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }
  create(data: any) {
    const options: HttpOptions = {
      path: PATH.ZNS_TEMPLATE.CREATE,
      url: URL_ZALO,
      body: data,
    };
    return this.httpClient.post<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  update(data: ZnsTemplateDetail) {
    const options: HttpOptions = {
      path: PATH.ZNS_TEMPLATE.UPDATE,
      url: URL_ZALO,
      body: data,
    };
    return this.httpClient.put<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  delete(maMau: string) {
    const options: HttpOptions = {
      path: PATH.ZNS_TEMPLATE.DELETE,
      url: URL_ZALO,
      params: {
        maMau: maMau,
      },
    };
    return this.httpClient.delete<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  sendApproval(data: any) {
    const { caiDatTSo, ...rest } = data;
    const requestData = {
      ...rest,
      tsoRequests: caiDatTSo,
    };

    const options: HttpOptions = {
      path: PATH.ZNS_TEMPLATE.SEND_APPROVAL,
      url: URL_ZALO,
      body: requestData,
    };

    return this.httpClient.post<ResponseData<any>>(options);
  }

  updateThamSo(data: any) {
    const options: HttpOptions = {
      path: PATH.ZNS_TEMPLATE.UPDATE_TSO,
      url: URL_ZALO,
      body: data,
    };
    return this.httpClient.put<ResponseData<any>>(options).pipe(
      map((response: ResponseData<any>) => {
        return response;
      })
    );
  }

  downloadExcel(data: ZnsTemplateSearch, fileName: string) {
    const options: HttpOptions = {
      path: PATH.ZNS_TEMPLATE.DOWNLOAD_EXCEL + '/' + fileName,
      url: URL_ZALO,
      responseType: 'blob',
      observe: 'response',
      body: { ...data },
    };
    return this.httpClient.post(options).pipe(
      map((response: any) => {
        return response;
      })
    );
  }
}
