import { inject, Injectable } from '@angular/core';
import {
  HttpClientService,
  HttpOptions,
  PageResponse,
  ResponseData,
  SearchChangedEvent,
} from '@epas/core';
import { PATH } from '@/constants/path.constant';
import { URL_BPM } from '@/constants/url.constant';
import { map } from 'rxjs';
import {
  ComCfgTxnContentDtlDto,
  ComCfgTxnContentDtlSaveDto,
  ComCfgTxnContentDto,
  ComCfgTxnContentSaveDto,
} from '@/interfaces/com-cfg-txn-content.interface';

@Injectable({
  providedIn: 'root',
})
export class ComCfgTxnContentService {
  private readonly httpClient = inject(HttpClientService);

  getAll() {
    const options: HttpOptions = {
      path: PATH.TXN_CONTENT.SEARCH,
      url: URL_BPM,
    };

    return this.httpClient.post<ResponseData<ResponseData<ComCfgTxnContentDto[]>>>(options).pipe(
      map((res) => {
        return {
          data: res?.data,
        };
      }),
    );
  }

  save(dto: ComCfgTxnContentSaveDto) {
    const options: HttpOptions = {
      path: PATH.TXN_CONTENT.SAVE,
      url: URL_BPM,
      body: dto,
    };
    return this.httpClient.post<ResponseData<ComCfgTxnContentDto>>(options);
  }

  delete(id: number) {
    const options: HttpOptions = {
      path: `${PATH.TXN_CONTENT.DELETE}/${id}`,
      url: URL_BPM,
    };
    return this.httpClient.delete<ResponseData<string>>(options);
  }

  exportExcel(data: ComCfgTxnContentDto[]) {
    const options: HttpOptions = {
      path: PATH.TXN_CONTENT.EXPORT_EXCEL,
      url: URL_BPM,
      body: data,
      responseType: 'blob',
      observe: 'response',
    };
    console.log('options', options);

    return this.httpClient.post(options).pipe(map((response: any) => response));
  }

  checkContentCodeExist(contentCode: string) {
    const options: HttpOptions = {
      path: PATH.TXN_CONTENT.CHECK_EXISTS,
      url: URL_BPM,
      params: {
        contentCode,
      },
    };

    return this.httpClient.get<ResponseData<boolean>>(options).pipe(
      map((res) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      }),
    );
  }

  detailDelete(id: number) {
    const options: HttpOptions = {
      path: `${PATH.TXN_CONTENT.DELETE_DETAIL}/${id}`,
      url: URL_BPM,
    };
    return this.httpClient.delete<ResponseData<string>>(options);
  }

  detailSearch(contentCode: string, event?: SearchChangedEvent) {
    const options: HttpOptions = {
      path: PATH.TXN_CONTENT.DETAIL_SEARCH,
      url: URL_BPM,
      params: {
        contentCode,
        page: event?.paginator?.pageIndex ?? 0,
        size: event?.paginator?.pageSize ?? 10,
        keyword: event?.searchTerm ?? '',
      },
    };

    return this.httpClient.get<ResponseData<any>>(options).pipe(
      map((res) => {
        const page = res.data;

        return {
          ...res,
          data: {
            content: page.content,
            totalElements: page.totalElements,
            pageNumber: page.number,
            pageSize: page.size,
          } as PageResponse<ComCfgTxnContentDtlDto[]>,
        };
      }),
    );
  }

  exportExcelDetail(dto: ComCfgTxnContentDtlSaveDto[], fileName: string) {
    const options: HttpOptions = {
      path: PATH.TXN_CONTENT.EXPORT_EXCEL_DETAIL,
      url: URL_BPM,
      body: dto,
      params: { fileName },
      responseType: 'blob',
      observe: 'response',
    };

    return this.httpClient.post(options).pipe(map((res) => res));
  }

  checkDetailCodeExist(contentCode: string, contentDtlCode: string) {
    const options: HttpOptions = {
      path: PATH.TXN_CONTENT.CHECK_DETAIL_CODE_EXIST,
      url: URL_BPM,
      params: {
        contentCode,
        contentDtlCode,
      },
    };

    return this.httpClient.get<ResponseData<boolean>>(options).pipe(
      map((res) => {
        if (res.status === 200) {
          return res.data;
        }
        throw new Error(res.message || 'Có lỗi xảy ra');
      }),
    );
  }
}
